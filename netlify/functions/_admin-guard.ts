import { init } from "@instantdb/admin";

const APP_ID = process.env.INSTANT_APP_ID!;
const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN!;
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const adminDb = init({ appId: APP_ID, adminToken: ADMIN_TOKEN });

export function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export async function requireAdmin(req: Request) {
  if (!APP_ID || !ADMIN_TOKEN) {
    return { error: jsonResponse({ ok: false, error: "Server not configured" }, 500) };
  }
  if (ADMIN_EMAILS.length === 0) {
    return { error: jsonResponse({ ok: false, error: "No ADMIN_EMAILS configured" }, 500) };
  }
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return { error: jsonResponse({ ok: false, error: "Missing auth token" }, 401) };

  let user;
  try {
    user = await adminDb.auth.verifyToken(token);
  } catch {
    return { error: jsonResponse({ ok: false, error: "Invalid auth token" }, 401) };
  }
  const email = (user?.email ?? "").toLowerCase();
  if (!email || !ADMIN_EMAILS.includes(email)) {
    return { error: jsonResponse({ ok: false, error: "Not an admin" }, 403) };
  }
  return { user, email };
}
