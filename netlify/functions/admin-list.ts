import { requireAdmin, adminDb, jsonResponse } from "./_admin-guard";

export default async (req: Request) => {
  const guard = await requireAdmin(req);
  if (guard.error) return guard.error;

  const url = new URL(req.url);
  const type = url.searchParams.get("type");

  if (type === "applications") {
    const status = url.searchParams.get("status") ?? "pending";
    const { profiles } = (await adminDb.query({
      profiles: {
        $: { where: { status } },
        user: {},
      },
    })) as { profiles: any[] };

    // Pull documents for each user
    const userIds = profiles.map((p) => p.user?.[0]?.id).filter(Boolean);
    const { documents } = (await adminDb.query({
      documents: {
        $: { where: { "owner.id": { $in: userIds } } },
        owner: {},
      },
    })) as { documents: any[] };

    return jsonResponse({
      ok: true,
      profiles: profiles.map((p) => {
        const u = Array.isArray(p.user) ? p.user[0] : p.user;
        const userId = u?.id;
        return {
          ...p,
          userEmail: u?.email,
          userId,
          documents: documents.filter((d) => {
            const owner = Array.isArray(d.owner) ? d.owner[0] : d.owner;
            return owner?.id === userId;
          }),
        };
      }),
    });
  }

  if (type === "shifts") {
    const { shifts } = (await adminDb.query({
      shifts: {
        $: { order: { date: "desc" } },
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
        };
      }),
    });
  }

  if (type === "facilities") {
    const { facilities } = (await adminDb.query({
      facilities: { $: { order: { name: "asc" } } },
    })) as { facilities: any[] };
    return jsonResponse({ ok: true, facilities });
  }

  if (type === "whoami") {
    return jsonResponse({ ok: true, email: guard.email });
  }

  return jsonResponse({ ok: false, error: `Unknown type: ${type}` }, 400);
};
