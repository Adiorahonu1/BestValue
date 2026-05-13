import { db } from "./db";
import { ShiftStatus } from "./constants";
import { hoursBetween } from "./time";

export async function claimShift(shiftId: string, userId: string) {
  await db.transact([
    db.tx.shifts[shiftId].update({
      status: ShiftStatus.Claimed,
      claimedAt: Date.now(),
    }),
    db.tx.shifts[shiftId].link({ claimedBy: userId }),
  ]);
}

export async function dropShift(shiftId: string, userId: string) {
  await db.transact([
    db.tx.shifts[shiftId].update({ status: ShiftStatus.Open }),
    db.tx.shifts[shiftId].unlink({ claimedBy: userId }),
  ]);
}

export type ShiftTotals = { totalHours: number; totalEarned: number };

export function computeShiftTotals(
  shifts: { startTime: string; endTime: string; hourlyRate: number }[]
): ShiftTotals {
  return shifts.reduce<ShiftTotals>(
    (acc, s) => {
      const hrs = hoursBetween(s.startTime, s.endTime);
      acc.totalHours += hrs;
      acc.totalEarned += hrs * s.hourlyRate;
      return acc;
    },
    { totalHours: 0, totalEarned: 0 }
  );
}
