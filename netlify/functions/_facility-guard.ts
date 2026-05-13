import { init } from "@instantdb/admin";

const APP_ID = process.env.INSTANT_APP_ID!;
const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN!;

export const adminDb = init({ appId: APP_ID, adminToken: ADMIN_TOKEN });

export function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export async function requireFacilityUser(req: Request) {
  if (!APP_ID || !ADMIN_TOKEN) {
    return { error: jsonResponse({ ok: false, error: "Server not configured" }, 500) };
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
  if (!email) return { error: jsonResponse({ ok: false, error: "No email on session" }, 401) };

  const { facilities } = (await adminDb.query({
    facilities: { $: { where: { contactEmail: email } } },
  })) as { facilities: Array<{ id: string; name: string }> };

  if (facilities.length === 0) {
    return {
      error: jsonResponse(
        {
          ok: false,
          error:
            "This email is not registered as a facility contact. Reach out to the Best Value team to get access.",
        },
        403
      ),
    };
  }

  return { user, email, facilities };
}
