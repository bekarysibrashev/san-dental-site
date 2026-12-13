import { env } from "cloudflare:workers";

export function database(): D1Database {
  return env.DB;
}

export function clean(value: unknown, max = 500): string {
  return String(value ?? "").trim().slice(0, max);
}

export function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 25_000) throw new Error("payload_too_large");
  const value = await request.json();
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("invalid_json");
  }
  return value as Record<string, unknown>;
}
