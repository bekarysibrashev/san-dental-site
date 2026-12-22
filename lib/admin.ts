import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const cookieName = "san_admin_session";
const sessionDurationSeconds = 12 * 60 * 60;

function settings() {
  return {
    email: String(process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    password: String(process.env.ADMIN_PASSWORD || ""),
    secret: String(process.env.ADMIN_SESSION_SECRET || ""),
  };
}

export function adminAuthConfigured() {
  const config = settings();
  return Boolean(config.email && config.password.length >= 16 && config.secret.length >= 32);
}

export function verifyAdminCredentials(email: string, password: string) {
  const config = settings();
  if (!adminAuthConfigured() || email.trim().toLowerCase() !== config.email) return false;
  const supplied = createHash("sha256").update(password).digest();
  const expected = createHash("sha256").update(config.password).digest();
  return timingSafeEqual(supplied, expected);
}

export function createAdminSession() {
  const config = settings();
  const expiresAt = Math.floor(Date.now() / 1000) + sessionDurationSeconds;
  const signature = createHmac("sha256", config.secret)
    .update(`${config.email}:${expiresAt}`)
    .digest("base64url");
  return { token: `${expiresAt}.${signature}`, expiresAt };
}

function isValidSession(token: string | undefined) {
  const config = settings();
  if (!token || !adminAuthConfigured()) return false;
  const [rawExpiresAt, signature, extra] = token.split(".");
  const expiresAt = Number(rawExpiresAt);
  if (extra || !Number.isInteger(expiresAt) || expiresAt <= Date.now() / 1000 || !signature) return false;
  const expected = createHmac("sha256", config.secret)
    .update(`${config.email}:${expiresAt}`)
    .digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function requireAdmin() {
  const config = settings();
  const session = (await cookies()).get(cookieName)?.value;
  if (!isValidSession(session)) redirect("/admin/login");
  return {
    user: { email: config.email },
    allowed: true,
    allowlistConfigured: true,
  };
}

export const adminSessionCookie = cookieName;
export const adminSessionDuration = sessionDurationSeconds;
