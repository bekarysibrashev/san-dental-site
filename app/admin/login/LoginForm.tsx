"use client";

import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        setError(result?.error === "admin_not_configured" ? "Вход не настроен." : "Проверьте email и пароль.");
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Не удалось подключиться. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={submit}>
      <label className="block text-sm font-medium">
        Email
        <input className="mt-1.5 w-full rounded-lg border border-[#d9d2c5] px-3 py-2.5 outline-none focus:border-[#826b4d]" type="email" name="email" autoComplete="username" required />
      </label>
      <label className="block text-sm font-medium">
        Пароль
        <input className="mt-1.5 w-full rounded-lg border border-[#d9d2c5] px-3 py-2.5 outline-none focus:border-[#826b4d]" type="password" name="password" autoComplete="current-password" required />
      </label>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <button className="w-full rounded-lg bg-[#826b4d] px-4 py-3 font-semibold text-white disabled:opacity-60" type="submit" disabled={pending}>
        {pending ? "Проверяем…" : "Войти"}
      </button>
    </form>
  );
}
