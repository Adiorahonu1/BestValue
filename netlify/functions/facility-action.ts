import { requireFacilityUser, adminDb, jsonResponse } from "./_facility-guard";
import { id } from "@instantdb/admin";

type Body =
  | {
      action: "createShift";
      facilityId: string;
      date: string;
      startTime: string;
      endTime: string;
      hourlyRate: number;
      notes?: string;
    }
  | { action: "deleteShift"; shiftId: string };

export default async (req: Request) => {
  if (req.method !== "POST")
    return jsonResponse({ ok: false, error: "POST only" }, 405);

  const guard = await requireFacilityUser(req);
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }

  const facilityIds = new Set(guard.facilities.map((f) => f.id));
  const now = Date.now();

  switch (body.action) {
    case "createShift": {
      const { facilityId, date, startTime, endTime, hourlyRate, notes } = body;
      if (!facilityId || !date || !startTime || !endTime || hourlyRate == null)
        return jsonResponse({ ok: false, error: "Missing required fields" }, 400);
      if (!facilityIds.has(facilityId))
        return jsonResponse({ ok: false, error: "Not authorized for this facility" }, 403);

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
      // Verify the shift belongs to one of this user's facilities + is still open
      const { shifts } = (await adminDb.query({
        shifts: {
          $: { where: { id: body.shiftId } },
          facility: {},
        },
      })) as unknown as {
        shifts: Array<{ status: string; facility?: { id: string } | Array<{ id: string }> }>;
      };
      const shift = shifts[0];
      if (!shift) return jsonResponse({ ok: false, error: "Shift not found" }, 404);
      const facility = Array.isArray(shift.facility) ? shift.facility[0] : shift.facility;
      if (!facility || !facilityIds.has(facility.id))
        return jsonResponse({ ok: false, error: "Not authorized" }, 403);
      if (shift.status !== "open")
        return jsonResponse(
          { ok: false, error: "Only open shifts can be deleted. Contact support for claimed shifts." },
          400
        );

      await adminDb.transact([adminDb.tx.shifts[body.shiftId].delete()]);
      return jsonResponse({ ok: true });
    }

    default:
      return jsonResponse({ ok: false, error: "Unknown action" }, 400);
  }
};
