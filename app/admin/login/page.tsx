import { adminAuthConfigured } from "@/lib/admin";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const configured = adminAuthConfigured();
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5f0] px-5 py-10 text-[#2f2a25]">
      <section className="w-full max-w-md rounded-2xl border border-[#ded7cd] bg-white p-7 shadow-sm sm:p-9">
        <p className="text-sm uppercase tracking-[0.22em] text-[#826b4d]">SAN Dental</p>
        <h1 className="mt-2 text-3xl font-semibold">Вход в админку</h1>
        <p className="mt-2 text-sm text-[#6f675e]">Статистика кликов и обращения пациентов.</p>
        {configured ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
            Вход ещё не настроен. Добавьте ADMIN_EMAIL, ADMIN_PASSWORD и ADMIN_SESSION_SECRET в переменные окружения сервиса.
          </p>
        )}
      </section>
    </main>
  );
}
