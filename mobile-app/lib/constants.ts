export const ShiftStatus = {
  Open: "open",
  Claimed: "claimed",
  Completed: "completed",
  Cancelled: "cancelled",
} as const;
export type ShiftStatusValue = (typeof ShiftStatus)[keyof typeof ShiftStatus];

export const ProfileStatus = {
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
} as const;
export type ProfileStatusValue = (typeof ProfileStatus)[keyof typeof ProfileStatus];

export const DocumentType = {
  Resume: "resume",
  CnaCert: "cnaCert",
  DriversLicense: "driversLicense",
  Ssn: "ssn",
  Bls: "bls",
  Tb: "tb",
  Physical: "physical",
} as const;
export type DocumentTypeValue = (typeof DocumentType)[keyof typeof DocumentType];
