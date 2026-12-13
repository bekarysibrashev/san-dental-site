import { clean, database, jsonResponse, readJson } from "@/lib/db";

export const dynamic = "force-dynamic";

const allowedEvents = new Set(["page_view", "click", "lead_submit"]);

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const eventName = clean(body.eventName, 40);
    if (!allowedEvents.has(eventName)) return jsonResponse({ ok: false }, 400);

    await database()
      .prepare(
        `INSERT INTO events (
          event_name, button_id, button_text, target_href, page_hash, page_title,
          visitor_id, session_id, referrer, utm_source, utm_medium, utm_campaign, device
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        eventName,
        clean(body.buttonId, 180),
        clean(body.buttonText, 240),
        clean(body.targetHref, 500),
        clean(body.pageHash, 160),
        clean(body.pageTitle, 240),
        clean(body.visitorId, 100),
        clean(body.sessionId, 100),
        clean(body.referrer, 1000),
        clean(body.utmSource, 200),
        clean(body.utmMedium, 200),
        clean(body.utmCampaign, 200),
        clean(body.device, 30),
      )
      .run();

    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ ok: false }, 400);
  }
}
