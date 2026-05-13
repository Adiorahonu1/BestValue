/**
 * Smoke test the apply function locally by calling its default export
 * with a synthetic Request. Verifies the InstantDB write path works
 * end-to-end without spinning up Netlify Dev.
 *
 * Cleanup: deletes the test user + profile + docs after asserting success.
 *
 *   INSTANT_APP_ID=... INSTANT_APP_ADMIN_TOKEN=... npx tsx scripts/smoke-apply.ts
 */
import { init } from "@instantdb/admin";
import handler from "../netlify/functions/apply";

const APP_ID = process.env.INSTANT_APP_ID!;
const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN!;
const TEST_EMAIL = `smoke-${Date.now()}@example.com`;

async function main() {
  const req = new Request("http://localhost/api/apply", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      firstName: "Smoke",
      lastName: "Test",
      email: TEST_EMAIL,
      phone: "555-0000",
      city: "Newark",
      zip: "07102",
      certState: "NJ",
      certStatus: "active",
      yearsExperience: "1",
      hoursAvailable: "20",
      availability: ["days"],
      documents: [
        {
          type: "resume",
          url: "https://res.cloudinary.com/dhwk35ojb/raw/upload/v1/smoke-test.pdf",
        },
      ],
    }),
  });

  const res = await (handler as any)(req, {});
  const body = await res.json();

  if (!res.ok || !body.ok) {
    console.error("FAIL:", res.status, body);
    process.exit(1);
  }
  console.log("OK:", body);

  // Cleanup
  const db = init({ appId: APP_ID, adminToken: ADMIN_TOKEN });
  const { profiles, documents } = (await db.query({
    profiles: { $: { where: { "user.email": TEST_EMAIL } } },
    documents: { $: { where: { "owner.email": TEST_EMAIL } } },
  })) as { profiles: Array<{ id: string }>; documents: Array<{ id: string }> };

  await db.transact([
    ...profiles.map((p) => db.tx.profiles[p.id].delete()),
    ...documents.map((d) => db.tx.documents[d.id].delete()),
  ]);
  await db.auth.deleteUser({ email: TEST_EMAIL });
  console.log(
    `Cleaned up: ${profiles.length} profile(s), ${documents.length} doc(s), 1 user`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
