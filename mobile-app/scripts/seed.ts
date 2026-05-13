/**
 * Seed test data into InstantDB.
 *
 * Usage:
 *   1. Get an admin token from instantdb.com/dash → your app → Admin → Admin Token
 *   2. Run:  INSTANT_APP_ADMIN_TOKEN=<token> npx tsx scripts/seed.ts
 *
 * Creates: 1 facility + 3 open shifts (so the Shift Board has something to show).
 */
import { init, id } from "@instantdb/admin";
import schema from "../instant.schema";
import { isoNDaysAhead } from "../lib/time";
import { ShiftStatus } from "../lib/constants";

const APP_ID = "c0c81808-f715-4808-94de-60465575040e";
const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN;

if (!ADMIN_TOKEN) {
  console.error(
    "Set INSTANT_APP_ADMIN_TOKEN env var. Get token at https://instantdb.com/dash"
  );
  process.exit(1);
}

const db = init({ appId: APP_ID, adminToken: ADMIN_TOKEN, schema });

async function main() {
  const facilityId = id();
  const shift1 = id();
  const shift2 = id();
  const shift3 = id();
  const now = Date.now();

  await db.transact([
    db.tx.facilities[facilityId].update({
      name: "Sunrise Care Center",
      addressLine: "1240 Sunset Blvd",
      city: "Los Angeles",
      state: "CA",
      contactName: "Pat Nguyen",
      contactPhone: "555-201-0144",
    }),
    db.tx.shifts[shift1]
      .update({
        date: isoNDaysAhead(1),
        startTime: "07:00",
        endTime: "19:00",
        hourlyRate: 35,
        role: "CNA",
        notes: "Memory care unit. Two CNAs already on shift, you'd be the third.",
        status: ShiftStatus.Open,
        createdAt: now,
      })
      .link({ facility: facilityId }),
    db.tx.shifts[shift2]
      .update({
        date: isoNDaysAhead(2),
        startTime: "23:00",
        endTime: "07:00",
        hourlyRate: 38,
        role: "CNA",
        status: ShiftStatus.Open,
        createdAt: now,
      })
      .link({ facility: facilityId }),
    db.tx.shifts[shift3]
      .update({
        date: isoNDaysAhead(4),
        startTime: "15:00",
        endTime: "23:00",
        hourlyRate: 36,
        role: "CNA",
        status: ShiftStatus.Open,
        createdAt: now,
      })
      .link({ facility: facilityId }),
  ]);

  console.log("Seeded 1 facility + 3 open shifts");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
