import { addDays, toDateKey } from "@/lib/date";
import { dayTotals, dayWaterGoal } from "@/store/selectors";
import type { DailyLog, Goals } from "@/types";

export type Range = "today" | "week" | "month";
export const RANGE_DAYS: Record<Range, number> = { today: 1, week: 7, month: 30 };

export type DayPoint = {
  date: string;
  /** Short axis label (weekday letter or day of month). */
  label: string;
  log: DailyLog | undefined;
};

/** The last `n` days ending today, oldest first. Days with no log have `log: undefined`. */
export function lastDays(logs: Record<string, DailyLog>, n: number, today: Date = new Date()): DayPoint[] {
  const out: DayPoint[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(today, -i);
    const date = toDateKey(d);
    out.push({
      date,
      label: n <= 7 ? d.toLocaleDateString("en-US", { weekday: "narrow" }) : String(d.getDate()),
      log: logs[date],
    });
  }
  return out;
}

const avg = (nums: number[]) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0);

/** Averages over days that actually have a log (so an empty "today" doesn't drag them to 0). */
export function summarize(points: DayPoint[]) {
  const days = points.filter((p) => p.log).map((p) => ({ log: p.log as DailyLog, t: dayTotals(p.log as DailyLog) }));
  const withHr = days.filter((d) => d.log.heartRate > 0);
  const withSleep = days.filter((d) => d.log.sleepHours > 0);
  return {
    days: days.length,
    steps: Math.round(avg(days.map((d) => d.t.steps))),
    heartRate: Math.round(avg(withHr.map((d) => d.log.heartRate))),
    calories: Math.round(avg(days.map((d) => d.t.caloriesIn))),
    sleep: Math.round(avg(withSleep.map((d) => d.log.sleepHours)) * 10) / 10,
    water: Math.round(avg(days.map((d) => d.t.hydrationMl))),
    workoutMin: Math.round(avg(days.map((d) => d.t.workoutMinutes))),
  };
}

export const goalDays = (points: DayPoint[], goals: Goals) =>
  points.filter((p) => p.log && dayTotals(p.log).hydrationMl >= dayWaterGoal(goals, p.log)).length;
