// Demo mode for trying the mobile flow locally without a database or payment keys.
// Enabled only by NEXT_PUBLIC_MOCK_MODE=1 (see the "dev:mock" npm script); never set it in production.
import type { Slot } from "./slots";

export const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === "1";

/** Next 10 days, three slots a day at 7:00 PM, 8:30 PM and 9:30 PM India time. */
export function demoSlots(packageId: string): Slot[] {
  const minutes = packageId === "marriage" ? 60 : 45;
  const out: Slot[] = [];
  const now = Date.now();
  const todayIst = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  for (let d = 1; d <= 10; d++) {
    for (const [h, m] of [[19, 0], [20, 30], [21, 30]]) {
      // 19:00 IST = 13:30 UTC, etc.
      const start = Date.UTC(todayIst.getFullYear(), todayIst.getMonth(), todayIst.getDate() + d, h, m) - 330 * 60 * 1000;
      if (start <= now) continue;
      out.push({
        id: `demo_${packageId}_${start}`,
        startTime: new Date(start).toISOString(),
        endTime: new Date(start + minutes * 60 * 1000).toISOString(),
        isBooked: false,
      });
    }
  }
  return out;
}
