import { clean, database, jsonResponse, readJson } from "@/lib/db";
import { syncLeadToGoogleSheets } from "@/lib/google-sheets";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const rawFields = body.fields;
    if (!rawFields || typeof rawFields !== "object" || Array.isArray(rawFields)) {
      return jsonResponse({ ok: false, error: "invalid_fields" }, 400);
    }

    const fields = Object.fromEntries(
      Object.entries(rawFields as Record<string, unknown>)
        .slice(0, 30)
        .map(([key, value]) => [clean(key, 80), clean(value, 1000)]),
    );
    const name = clean(fields.name, 200);
    const phone = clean(fields.phone, 100);
    const age = clean(fields.age, 100);
    if (!phone) return jsonResponse({ ok: false, error: "phone_required" }, 400);

    const values = {
      name,
      phone,
      age,
      formName: clean(body.formName, 100),
      sourceLabel: clean(body.sourceLabel, 240),
      pageHash: clean(body.pageHash, 160),
      pageTitle: clean(body.pageTitle, 240),
      visitorId: clean(body.visitorId, 100),
      sessionId: clean(body.sessionId, 100),
      referrer: clean(body.referrer, 1000),
      utmSource: clean(body.utmSource, 200),
      utmMedium: clean(body.utmMedium, 200),
      utmCampaign: clean(body.utmCampaign, 200),
      device: clean(body.device, 30),
    };

    const result = await database().query<{ id: string }>(
        `INSERT INTO leads (
          name, phone, age, form_name, source_label, page_hash, page_title,
          visitor_id, session_id, referrer, utm_source, utm_medium, utm_campaign,
          device, fields_json, sheets_status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'pending')
        RETURNING id`,
      [
        values.name,
        values.phone,
        values.age,
        values.formName,
        values.sourceLabel,
        values.pageHash,
        values.pageTitle,
        values.visitorId,
        values.sessionId,
        values.referrer,
        values.utmSource,
        values.utmMedium,
        values.utmCampaign,
        values.device,
        JSON.stringify(fields),
      ]);

    const id = Number(result.rows[0]?.id);
    const createdAt = new Date().toISOString();
    const sheetsStatus = await syncLeadToGoogleSheets({ id, createdAt, ...values, fields });
    return jsonResponse({ ok: true, id, sheetsStatus });
  } catch {
    return jsonResponse({ ok: false, error: "submission_failed" }, 500);
  }
}
