import { env } from "cloudflare:workers";
import { requireChatGPTUser } from "@/app/chatgpt-auth";

export async function requireAdmin() {
  const user = await requireChatGPTUser("/admin");
  const allowedEmail = String(env.ADMIN_EMAIL || "").trim().toLowerCase();
  return {
    user,
    allowed: !allowedEmail || user.email.toLowerCase() === allowedEmail,
    allowlistConfigured: Boolean(allowedEmail),
  };
}
