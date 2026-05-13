// Shared helpers for the admin pages. No build step — plain ES modules.

export const INSTANT_APP_ID = "c0c81808-f715-4808-94de-60465575040e";
const AUTH_BASE = "https://api.instantdb.com/runtime";

const STORAGE_KEY = "bvh-admin-session";

export function readSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}
export function writeSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export async function sendMagicCode(email) {
  const res = await fetch(`${AUTH_BASE}/auth/send_magic_code`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, "app-id": INSTANT_APP_ID }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `Send code failed (${res.status})`);
  }
  return res.json();
}

export async function verifyMagicCode(email, code) {
  const res = await fetch(`${AUTH_BASE}/auth/verify_magic_code`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, code, "app-id": INSTANT_APP_ID }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `Verification failed (${res.status})`);
  }
  return res.json();
}

export async function apiList(type, params = {}) {
  const session = readSession();
  if (!session?.token) throw new Error("Not signed in");
  const q = new URLSearchParams({ type, ...params });
  const res = await fetch(`/api/admin/list?${q.toString()}`, {
    headers: { Authorization: `Bearer ${session.token}` },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    clearSession();
    const onLogin = /^\/admin\/?(index\.html)?$/.test(location.pathname);
    if (!onLogin) location.href = "/admin/";
    throw new Error(body.error || "Auth failed");
  }
  if (!res.ok || !body.ok) throw new Error(body.error || `Server error (${res.status})`);
  return body;
}

export async function apiAction(action, payload = {}) {
  const session = readSession();
  if (!session?.token) throw new Error("Not signed in");
  const res = await fetch("/api/admin/action", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${session.token}`,
    },
    body: JSON.stringify({ action, ...payload }),
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    clearSession();
    const onLogin = /^\/admin\/?(index\.html)?$/.test(location.pathname);
    if (!onLogin) location.href = "/admin/";
    throw new Error(body.error || "Auth failed");
  }
  if (!res.ok || !body.ok) throw new Error(body.error || `Server error (${res.status})`);
  return body;
}

export function fmtDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}
export function fmtTime12(hhmm) {
  if (!hhmm || !hhmm.includes(":")) return hhmm || "";
  const [h, m] = hhmm.split(":").map((x) => parseInt(x, 10));
  const period = h >= 12 ? "PM" : "AM";
  const hr12 = ((h + 11) % 12) + 1;
  return `${hr12}:${String(m).padStart(2, "0")} ${period}`;
}
export function durationHours(start, end) {
  if (!start || !end) return 0;
  const toMin = (s) => {
    const [h, m] = s.split(":").map(Number);
    return h * 60 + m;
  };
  let diff = toMin(end) - toMin(start);
  if (diff <= 0) diff += 24 * 60;
  return diff / 60;
}
export function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
