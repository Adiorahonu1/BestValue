import { requireAdmin, adminDb, jsonResponse } from "./_admin-guard";
import { id } from "@instantdb/admin";

type Body =
  | { action: "approveProfile"; profileId: string }
  | { action: "rejectProfile"; profileId: string }
  | {
      action: "createShift";
      facilityId: string;
      date: string;
      startTime: string;
      endTime: string;
      hourlyRate: number;
      notes?: string;
    }
  | { action: "deleteShift"; shiftId: string }
  | {
      action: "createFacility";
      name: string;
      addressLine: string;
      city: string;
      state: string;
      contactName: string;
      contactPhone: string;
      contactEmail?: string;
    }
  | {
      action: "updateFacility";
      facilityId: string;
      patch: Partial<{
        name: string;
        addressLine: string;
        city: string;
        state: string;
        contactName: string;
        contactPhone: string;
        contactEmail: string;
      }>;
    };

export default async (req: Request) => {
  if (req.method !== "POST")
    return jsonResponse({ ok: false, error: "POST only" }, 405);

  const guard = await requireAdmin(req);
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }

  const now = Date.now();

  switch (body.action) {
    case "approveProfile": {
      if (!body.profileId) return jsonResponse({ ok: false, error: "profileId required" }, 400);
      await adminDb.transact([
        adminDb.tx.profiles[body.profileId].update({
          status: "approved",
          approvedAt: now,
        }),
      ]);
      return jsonResponse({ ok: true });
    }

    case "rejectProfile": {
      if (!body.profileId) return jsonResponse({ ok: false, error: "profileId required" }, 400);
      await adminDb.transact([
        adminDb.tx.profiles[body.profileId].update({ status: "rejected" }),
      ]);
      return jsonResponse({ ok: true });
    }

    case "createShift": {
      const { facilityId, date, startTime, endTime, hourlyRate, notes } = body;
      if (!facilityId || !date || !startTime || !endTime || hourlyRate == null)
        return jsonResponse({ ok: false, error: "Missing required fields" }, 400);
      const shiftId = id();
      await adminDb.transact([
        adminDb.tx.shifts[shiftId]
          .update({
            date,
            startTime,
            endTime,
            hourlyRate,
            role: "CNA",
            status: "open",
            createdAt: now,
            ...(notes ? { notes } : {}),
          })
          .link({ facility: facilityId }),
      ]);
      return jsonResponse({ ok: true, shiftId });
    }

    case "deleteShift": {
      if (!body.shiftId) return jsonResponse({ ok: false, error: "shiftId required" }, 400);
      await adminDb.transact([adminDb.tx.shifts[body.shiftId].delete()]);
      return jsonResponse({ ok: true });
    }

    case "createFacility": {
      const { name, addressLine, city, state, contactName, contactPhone, contactEmail } = body;
      if (!name || !addressLine || !city || !state || !contactName || !contactPhone)
        return jsonResponse({ ok: false, error: "All facility fields required" }, 400);
      const facilityId = id();
      await adminDb.transact([
        adminDb.tx.facilities[facilityId].update({
          name,
          addressLine,
          city,
          state,
          contactName,
          contactPhone,
          ...(contactEmail ? { contactEmail: contactEmail.trim().toLowerCase() } : {}),
        }),
      ]);
      return jsonResponse({ ok: true, facilityId });
    }

    case "updateFacility": {
      if (!body.facilityId)
        return jsonResponse({ ok: false, error: "facilityId required" }, 400);
      const patch = { ...body.patch };
      if (patch.contactEmail) patch.contactEmail = patch.contactEmail.trim().toLowerCase();
      await adminDb.transact([
        adminDb.tx.facilities[body.facilityId].update(patch),
      ]);
      return jsonResponse({ ok: true });
    }

    default:
      return jsonResponse({ ok: false, error: "Unknown action" }, 400);
  }
};
