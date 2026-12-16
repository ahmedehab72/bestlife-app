/** "YYYY-MM-DD" in local time (no imports, so this file can be tested on its own). */
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const SCHEDULE_DAYS = 14;

/**
 * The dates a meal is planned on: every day in the next two weeks whose weekday is chosen (0 = Sunday … 6 = Saturday).
 * Today only counts while `time` ("HH:mm") hasn't passed yet.
 */
export function scheduleDates(days: number[], time: string, now: Date = new Date(), count = SCHEDULE_DAYS): string[] {
  const out: string[] = [];
  const [h, m] = time.split(":").map(Number);
  for (let i = 0; i < count; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (!days.includes(day.getDay())) continue;
    if (i === 0 && new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m).getTime() <= now.getTime()) continue;
    out.push(key(day));
  }
  return out;
}
