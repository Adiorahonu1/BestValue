import { readSession, clearSession } from "/admin/admin.js";

async function call(endpoint, init) {
  const session = readSession();
  if (!session?.token) throw new Error("Not signed in");
  const res = await fetch(endpoint, {
    ...(init || {}),
    headers: {
      ...(init?.headers || {}),
      Authorization: `Bearer ${session.token}`,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    clearSession();
    const onLogin = /^\/facility\/?(index\.html)?$/.test(location.pathname);
    if (!onLogin) location.href = "/facility/";
    throw new Error(body.error || "Auth failed");
  }
  if (!res.ok || !body.ok) throw new Error(body.error || `Server error (${res.status})`);
  return body;
}

export async function apiList(type, params = {}) {
  const q = new URLSearchParams({ type, ...params });
  return call(`/api/facility/list?${q.toString()}`);
}

export async function apiAction(action, payload = {}) {
  return call("/api/facility/action", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
}
