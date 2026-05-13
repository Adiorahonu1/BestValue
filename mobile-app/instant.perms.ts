import type { InstantRules } from "@instantdb/react-native";

const rules = {
  $default: {
    allow: {
      view: "auth.id != null",
      create: "false",
      update: "false",
      delete: "false",
    },
  },
  shifts: {
    allow: {
      view: "auth.id != null",
      create: "false",
      update:
        "auth.id != null && (data.status == 'open' || auth.id in data.ref('claimedBy.id'))",
      delete: "false",
    },
  },
  profiles: {
    bind: ["isOwner", "auth.id in data.ref('user.id')"],
    allow: {
      view: "isOwner",
      create: "isOwner",
      update: "isOwner",
      delete: "false",
    },
  },
  documents: {
    bind: ["isOwner", "auth.id in data.ref('owner.id')"],
    allow: {
      view: "isOwner",
      create: "isOwner",
      update: "isOwner",
      delete: "isOwner",
    },
  },
} satisfies InstantRules;

export default rules;
