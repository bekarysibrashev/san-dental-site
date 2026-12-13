(() => {
  const safeStorage = (storage, key, factory) => {
    try {
      let value = storage.getItem(key);
      if (!value) {
        value = factory();
        storage.setItem(key, value);
      }
      return value;
    } catch {
      return factory();
    }
  };

  const makeId = () =>
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const visitorId = safeStorage(localStorage, "sd_visitor_id", makeId);
  const sessionId = safeStorage(sessionStorage, "sd_session_id", makeId);
  const params = new URLSearchParams(location.search);
  const attribution = {
    utmSource: params.get("utm_source") || "",
    utmMedium: params.get("utm_medium") || "",
    utmCampaign: params.get("utm_campaign") || "",
  };
  const device = matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop";

  const text = (value, max = 180) => String(value || "").trim().replace(/\s+/g, " ").slice(0, max);
  const context = () => ({
    visitorId,
    sessionId,
    pageHash: location.hash || "#start",
    pageTitle: document.title,
    referrer: document.referrer,
    device,
    ...attribution,
  });

  const sendEvent = (payload) => {
    fetch("/api/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...context(), ...payload }),
      keepalive: true,
    }).catch(() => {});
  };

  const buttonIdentity = (element) => {
    const label = text(
      element.getAttribute("aria-label") || element.dataset.lead || element.textContent,
    );
    const href = element.getAttribute("href") || "";
    const explicit = element.dataset.analyticsId || element.id;
    const raw = explicit || `${location.hash || "start"}|${label}|${href}`;
    return {
      buttonId: text(raw.toLowerCase().replace(/[^a-zа-яё0-9#]+/gi, "-"), 160),
      buttonText: label || element.tagName.toLowerCase(),
      targetHref: text(href, 300),
    };
  };

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target.closest("a, button, summary");
      if (!target || target.closest("#devsw, #devframe")) return;
      sendEvent({ eventName: "click", ...buttonIdentity(target) });
    },
    true,
  );

  document.addEventListener(
    "submit",
    async (event) => {
      const form = event.target.closest("form[data-form]");
      if (!form) return;
      event.preventDefault();
      event.stopImmediatePropagation();

      const submit = form.querySelector('button[type="submit"]');
      const ok = form.querySelector(".ok");
      let error = form.querySelector(".form-error");
      if (!error) {
        error = document.createElement("p");
        error.className = "form-error";
        error.style.cssText = "color:#9b2c2c;margin-top:10px";
        form.append(error);
      }
      error.textContent = "";
      if (ok) ok.hidden = true;
      if (submit) submit.disabled = true;

      const fields = Object.fromEntries(new FormData(form).entries());
      const dialog = form.closest("dialog");
      const sourceLabel = text(
        dialog?.querySelector("h3")?.textContent || form.dataset.form || "Форма сайта",
      );

      try {
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...context(), fields, formName: form.dataset.form, sourceLabel }),
        });
        if (!response.ok) throw new Error("lead_failed");
        form.reset();
        if (ok) ok.hidden = false;
        sendEvent({ eventName: "lead_submit", buttonId: form.dataset.form, buttonText: sourceLabel });
      } catch {
        error.textContent = "Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в WhatsApp.";
      } finally {
        if (submit) submit.disabled = false;
      }
    },
    true,
  );

  sendEvent({ eventName: "page_view", buttonId: "page-view", buttonText: document.title });
})();
