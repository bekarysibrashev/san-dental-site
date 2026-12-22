import { clean, database } from "@/lib/db";

type SheetLead = {
  id: number;
  createdAt: string;
  name: string;
  phone: string;
  age: string;
  formName: string;
  sourceLabel: string;
  pageHash: string;
  pageTitle: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  device: string;
  fields: Record<string, string>;
};

export async function syncLeadToGoogleSheets(lead: SheetLead) {
  const url = clean(process.env.GOOGLE_SHEETS_WEBHOOK_URL, 1000);
  const secret = clean(process.env.GOOGLE_SHEETS_SECRET, 500);
  if (!url || !secret) return "not_configured";
  if (!url.startsWith("https://script.google.com/macros/s/")) return "invalid_url";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, ...lead }),
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`sheets_${response.status}`);
    const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
    if (!result?.ok) throw new Error("sheets_rejected");
    await database().query("UPDATE leads SET sheets_status = 'synced' WHERE id = $1", [lead.id]);
    return "synced";
  } catch {
    await database().query("UPDATE leads SET sheets_status = 'failed' WHERE id = $1", [lead.id]);
    return "failed";
  }
}
