import { database } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

type Summary = {
  page_views: number;
  clicks: number;
  unique_visitors: number;
  leads: number;
};

type ButtonRow = {
  button_id: string;
  button_text: string;
  page_hash: string;
  clicks: number;
  unique_visitors: number;
};

type LeadRow = {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  age: string;
  source_label: string;
  page_hash: string;
  utm_source: string;
  sheets_status: string;
};

export default async function AdminPage() {
  const auth = await requireAdmin();
  if (!auth.allowed) {
    return (
      <main className="mx-auto max-w-xl p-8">
        <h1 className="text-2xl font-semibold">Доступ запрещён</h1>
        <p className="mt-3 text-neutral-600">Этот аккаунт не добавлен как администратор сайта.</p>
      </main>
    );
  }

  const db = database();
  const [eventSummaryResult, leadSummaryResult, buttonResult, leadResult] = await Promise.all([
    db.query<Record<string, number>>(
        `SELECT
          SUM(CASE WHEN event_name = 'page_view' THEN 1 ELSE 0 END) AS page_views,
          SUM(CASE WHEN event_name = 'click' THEN 1 ELSE 0 END) AS clicks,
          COUNT(DISTINCT visitor_id) AS unique_visitors
        FROM events`,
    ),
    db.query<{ leads: string }>("SELECT COUNT(*) AS leads FROM leads"),
    db.query<ButtonRow>(
        `SELECT button_id, MAX(button_text) AS button_text, MAX(page_hash) AS page_hash,
          COUNT(*) AS clicks, COUNT(DISTINCT visitor_id) AS unique_visitors
        FROM events WHERE event_name = 'click'
        GROUP BY button_id ORDER BY clicks DESC LIMIT 150`,
    ),
    db.query<LeadRow>(
        `SELECT id, created_at, name, phone, age, source_label, page_hash, utm_source, sheets_status
        FROM leads ORDER BY id DESC LIMIT 200`,
    ),
  ]);

  const eventSummary = eventSummaryResult.rows[0];
  const leadSummary = leadSummaryResult.rows[0];
  const buttonRows = buttonResult.rows;
  const leads = leadResult.rows;

  const summary: Summary = {
    page_views: Number(eventSummary?.page_views || 0),
    clicks: Number(eventSummary?.clicks || 0),
    unique_visitors: Number(eventSummary?.unique_visitors || 0),
    leads: Number(leadSummary?.leads || 0),
  };

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#2f2a25]">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <header className="flex flex-col gap-3 border-b border-[#d8d0c4] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-[#826b4d]">SAN Dental</p>
            <h1 className="mt-1 text-3xl font-semibold">Статистика сайта</h1>
            <p className="mt-2 text-sm text-[#6f675e]">Администратор: {auth.user.email}</p>
          </div>
          <form action="/api/admin/logout" method="post">
            <button className="text-sm underline underline-offset-4" type="submit">Выйти</button>
          </form>
        </header>

        {!auth.allowlistConfigured && (
          <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
            До публичного запуска нужно указать единственный разрешённый email администратора.
          </div>
        )}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Просмотры", summary.page_views],
            ["Посетители", summary.unique_visitors],
            ["Клики", summary.clicks],
            ["Обращения", summary.leads],
          ].map(([label, value]) => (
            <article key={String(label)} className="rounded-2xl border border-[#ded7cd] bg-white p-5 shadow-sm">
              <p className="text-sm text-[#756d63]">{label}</p>
              <p className="mt-2 text-4xl font-semibold">{value}</p>
            </article>
          ))}
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#ded7cd] bg-white shadow-sm">
          <div className="border-b border-[#ece7df] px-5 py-4"><h2 className="text-xl font-semibold">Клики по кнопкам</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#f5f2ed] text-[#70685f]"><tr><th className="px-5 py-3">Кнопка</th><th className="px-5 py-3">Страница</th><th className="px-5 py-3">Клики</th><th className="px-5 py-3">Люди</th></tr></thead>
              <tbody>
                {buttonRows.map((row) => <tr key={row.button_id} className="border-t border-[#eee9e2]"><td className="px-5 py-3 font-medium">{row.button_text || row.button_id}</td><td className="px-5 py-3 text-[#70685f]">{row.page_hash}</td><td className="px-5 py-3">{row.clicks}</td><td className="px-5 py-3">{row.unique_visitors}</td></tr>)}
                {!buttonRows.length && <tr><td className="px-5 py-8 text-[#70685f]" colSpan={4}>Кликов пока нет.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#ded7cd] bg-white shadow-sm">
          <div className="border-b border-[#ece7df] px-5 py-4"><h2 className="text-xl font-semibold">Обращения</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-[#f5f2ed] text-[#70685f]"><tr><th className="px-5 py-3">Дата</th><th className="px-5 py-3">Имя</th><th className="px-5 py-3">Телефон</th><th className="px-5 py-3">Возраст</th><th className="px-5 py-3">Обращение</th><th className="px-5 py-3">Источник</th><th className="px-5 py-3">Google Sheets</th></tr></thead>
              <tbody>
                {leads.map((lead) => <tr key={lead.id} className="border-t border-[#eee9e2]"><td className="whitespace-nowrap px-5 py-3">{new Date(lead.created_at).toLocaleString("ru-RU")}</td><td className="px-5 py-3 font-medium">{lead.name || "—"}</td><td className="px-5 py-3">{lead.phone}</td><td className="px-5 py-3">{lead.age || "—"}</td><td className="px-5 py-3">{lead.source_label || lead.page_hash}</td><td className="px-5 py-3">{lead.utm_source || "Прямой"}</td><td className="px-5 py-3">{lead.sheets_status === "synced" ? "Записано" : lead.sheets_status === "failed" ? "Ошибка" : "Ожидает"}</td></tr>)}
                {!leads.length && <tr><td className="px-5 py-8 text-[#70685f]" colSpan={7}>Обращений пока нет.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
