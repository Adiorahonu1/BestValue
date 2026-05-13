/**
 * Approve a CNA's profile so they can pass the pending gate.
 *
 * Usage:
 *   1. Get an admin token from instantdb.com/dash → your app → Admin → Admin Token
 *   2. Run:
 *        INSTANT_APP_ADMIN_TOKEN=<token> \
 *        APPROVE_EMAIL=adiorahonuora@gmail.com \
 *        npx tsx scripts/approve-me.ts
 *
 * Looks up the $users row by email, then upserts a linked profiles row
 * with status: "approved".
 */
import { init, id } from "@instantdb/admin";

const APP_ID = "c0c81808-f715-4808-94de-60465575040e";
const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN;
const EMAIL = (process.env.APPROVE_EMAIL ?? "").trim().toLowerCase();

if (!ADMIN_TOKEN) {
  console.error(
    "Set INSTANT_APP_ADMIN_TOKEN. Get token at https://instantdb.com/dash → your app → Admin"
  );
  process.exit(1);
}
if (!EMAIL) {
  console.error("Set APPROVE_EMAIL=<the email you signed in with>");
  process.exit(1);
}

const db = init({ appId: APP_ID, adminToken: ADMIN_TOKEN });

const PROFILE_DEFAULTS = {
  firstName: "Onuora",
  lastName: "Adiorah",
  phone: "555-000-0000",
  city: "Newark",
  zip: "07102",
  certState: "NJ",
  certStatus: "active",
  yearsExperience: "5",
  hoursAvailable: "40",
  availability: ["days", "evenings"],
};

async function main() {
  const { $users, profiles } = (await db.query({
    $users: { $: { where: { email: EMAIL } } },
    profiles: { $: { where: { "user.email": EMAIL } } },
  })) as {
    $users: Array<{ id: string; email: string }>;
    profiles: Array<{ id: string }>;
  };

  const user = $users[0];
  if (!user) {
    console.error(`No $users row found for ${EMAIL}. Sign in on the app first so Instant creates one.`);
    process.exit(1);
  }

  const now = Date.now();
  const existingProfileId = profiles[0]?.id;
  const profileId = existingProfileId ?? id();

  await db.transact([
    db.tx.profiles[profileId]
      .update({
        ...PROFILE_DEFAULTS,
        status: "approved",
        appliedAt: now,
        approvedAt: now,
      })
      .link({ user: user.id }),
  ]);

  console.log(
    existingProfileId
      ? `Updated existing profile for ${EMAIL} → approved`
      : `Created approved profile for ${EMAIL}`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
