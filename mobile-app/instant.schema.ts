import { i } from "@instantdb/react-native";

const _schema = i.schema({
  entities: {
    $users: i.entity({
      email: i.string().unique().indexed(),
    }),
    profiles: i.entity({
      firstName: i.string(),
      lastName: i.string(),
      phone: i.string(),
      city: i.string(),
      zip: i.string(),
      certState: i.string(),
      certStatus: i.string(),
      yearsExperience: i.string(),
      hoursAvailable: i.string(),
      availability: i.json(),
      status: i.string().indexed(),
      appliedAt: i.number().indexed(),
      approvedAt: i.number().optional(),
    }),
    facilities: i.entity({
      name: i.string().indexed(),
      addressLine: i.string(),
      city: i.string(),
      state: i.string(),
      contactName: i.string(),
      contactPhone: i.string(),
      contactEmail: i.string().indexed().optional(),
    }),
    shifts: i.entity({
      date: i.string().indexed(),
      startTime: i.string(),
      endTime: i.string(),
      hourlyRate: i.number(),
      role: i.string(),
      notes: i.string().optional(),
      status: i.string().indexed(),
      claimedAt: i.number().optional(),
      createdAt: i.number().indexed(),
    }),
    documents: i.entity({
      type: i.string().indexed(),
      url: i.string(),
      uploadedAt: i.number(),
      expiresAt: i.number().optional(),
    }),
  },
  links: {
    profileUser: {
      forward: { on: "profiles", has: "one", label: "user" },
      reverse: { on: "$users", has: "one", label: "profile" },
    },
    shiftFacility: {
      forward: { on: "shifts", has: "one", label: "facility" },
      reverse: { on: "facilities", has: "many", label: "shifts" },
    },
    shiftClaimedBy: {
      forward: { on: "shifts", has: "one", label: "claimedBy" },
      reverse: { on: "$users", has: "many", label: "claimedShifts" },
    },
    documentOwner: {
      forward: { on: "documents", has: "one", label: "owner" },
      reverse: { on: "$users", has: "many", label: "documents" },
    },
  },
});

type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
