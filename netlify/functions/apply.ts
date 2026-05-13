import type { Context } from "@netlify/functions";
import { init, id } from "@instantdb/admin";

const APP_ID = process.env.INSTANT_APP_ID;
const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN;

type DocPayload = { type: string; url: string };
type Body = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  zip: string;
  certState: string;
  certStatus: string;
  yearsExperience: string;
  hoursAvailable: string;
  availability: string[];
  documents: DocPayload[];
};

const REQUIRED_FIELDS: Array<keyof Body> = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "city",
  "zip",
  "certState",
  "certStatus",
  "yearsExperience",
  "hoursAvailable",
];

const ALLOWED_DOC_TYPES = new Set([
  "resume",
  "cnaCert",
  "driversLicense",
  "ssn",
  "bls",
  "tb",
  "physical",
]);

function bad(message: string, status = 400) {
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export default async (req: Request, _ctx: Context) => {
  if (req.method !== "POST") return bad("Method not allowed", 405);
  if (!APP_ID || !ADMIN_TOKEN) return bad("Server is not configured", 500);

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return bad("Invalid JSON body");
  }

  for (const f of REQUIRED_FIELDS) {
    if (!body[f] || String(body[f]).trim() === "") return bad(`Missing field: ${f}`);
  }
  const email = body.email.trim().toLowerCase();
  if (!email.includes("@")) return bad("Invalid email");

  const docs = Array.isArray(body.documents) ? body.documents : [];
  for (const d of docs) {
    if (!ALLOWED_DOC_TYPES.has(d.type)) return bad(`Unknown document type: ${d.type}`);
    if (!/^https:\/\/res\.cloudinary\.com\//.test(d.url)) return bad("Invalid document URL");
  }

  const db = init({ appId: APP_ID, adminToken: ADMIN_TOKEN });

  const existing = (await db.query({
    $users: { $: { where: { email } } },
    profiles: { $: { where: { "user.email": email } } },
  })) as {
    $users: Array<{ id: string }>;
    profiles: Array<{ id: string; status: string }>;
  };

  if (existing.profiles[0]) {
    const status = existing.profiles[0].status;
    return new Response(
      JSON.stringify({
        ok: false,
        error:
          status === "approved"
            ? "You're already approved. Open the app to start picking up shifts."
            : "We already have an application for this email. We'll email you when review is complete.",
      }),
      { status: 409, headers: { "content-type": "application/json" } }
    );
  }

  const now = Date.now();
  let userId = existing.$users[0]?.id;
  if (!userId) {
    await db.auth.createToken(email);
    const created = await db.auth.getUser({ email });
    userId = created.id;
  }

  const profileId = id();
  const txs: any[] = [
    db.tx.profiles[profileId]
      .update({
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        phone: body.phone.trim(),
        city: body.city.trim(),
        zip: body.zip.trim(),
        certState: body.certState.trim(),
        certStatus: body.certStatus.trim(),
        yearsExperience: body.yearsExperience.trim(),
        hoursAvailable: body.hoursAvailable.trim(),
        availability: Array.isArray(body.availability) ? body.availability : [],
        status: "pending",
        appliedAt: now,
      })
      .link({ user: userId }),
  ];

  for (const d of docs) {
    const docId = id();
    txs.push(
      db.tx.documents[docId]
        .update({ type: d.type, url: d.url, uploadedAt: now })
        .link({ owner: userId })
    );
  }

  await db.transact(txs);

  return new Response(JSON.stringify({ ok: true, profileId, userId }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
};
