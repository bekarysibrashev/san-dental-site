import { NextResponse } from "next/server";
import { adminAuthConfigured, adminSessionCookie, adminSessionDuration, createAdminSession, verifyAdminCredentials } from "@/lib/admin";
import { clean, jsonResponse, readJson } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const email = clean(body.email, 320);
    const password = String(body.password ?? "");
    if (!adminAuthConfigured()) {
      return jsonResponse({ ok: false, error: "admin_not_configured" }, 503);
    }
    if (!verifyAdminCredentials(email, password)) {
      return jsonResponse({ ok: false, error: "invalid_credentials" }, 401);
    }

    const session = createAdminSession();
    const response = NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
    response.cookies.set(adminSessionCookie, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: adminSessionDuration,
      expires: new Date(session.expiresAt * 1000),
    });
    return response;
  } catch {
    return jsonResponse({ ok: false, error: "invalid_request" }, 400);
  }
}
