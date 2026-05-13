import { requireFacilityUser, adminDb, jsonResponse } from "./_facility-guard";

export default async (req: Request) => {
  const guard = await requireFacilityUser(req);
  if (guard.error) return guard.error;

  const url = new URL(req.url);
  const type = url.searchParams.get("type");

  const facilityIds = guard.facilities.map((f) => f.id);

  if (type === "whoami") {
    return jsonResponse({
      ok: true,
      email: guard.email,
      facilities: guard.facilities,
    });
  }

  if (type === "shifts") {
    const { shifts } = (await adminDb.query({
      shifts: {
        $: {
          where: { "facility.id": { $in: facilityIds } },
          order: { date: "desc" },
        },
        facility: {},
        claimedBy: { profile: {} },
      },
    })) as { shifts: any[] };

    return jsonResponse({
      ok: true,
      shifts: shifts.map((s) => {
        const fac = Array.isArray(s.facility) ? s.facility[0] : s.facility;
        const claimer = Array.isArray(s.claimedBy) ? s.claimedBy[0] : s.claimedBy;
        const claimerProfile = Array.isArray(claimer?.profile)
          ? claimer.profile[0]
          : claimer?.profile;
        return {
          ...s,
          facilityName: fac?.name,
          facilityCity: fac?.city,
          claimedByEmail: claimer?.email,
          claimedByName: claimerProfile
            ? `${claimerProfile.firstName} ${claimerProfile.lastName}`
            : null,
          claimedByPhone: claimerProfile?.phone,
        };
      }),
    });
  }

  return jsonResponse({ ok: false, error: `Unknown type: ${type}` }, 400);
};
