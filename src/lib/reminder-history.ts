/*
 * The in-app list of past reminders. The phone doesn't tell the app which reminders it showed while the app was
 * closed (and the web shows none), so we remember what was planned and work out from the clock what came due.
 */

export type ReminderType = "water" | "workout" | "meal" | "activity";
export type ReminderContent = { type: ReminderType; title: string; body: string; route: string; /** What to open on that screen, e.g. the planner entry. */ targetId?: string };

/** Every reminder that is planned right now. */
export type ReminderPlan = {
  once: (ReminderContent & { at: string })[];
  /** `minutes` = minute of the day, `days` = 0 (Sunday) … 6 (Saturday). */
  repeating: (ReminderContent & { minutes: number; days: number[] })[];
};

export type FiredReminder = ReminderContent & { id: string; at: string };

export const EMPTY_PLAN: ReminderPlan = { once: [], repeating: [] };
const KEEP_DAYS = 14;
const KEEP_MAX = 100;

/** Reminders that fired after `since`, up to and including `now`. */
export function firedBetween(plan: ReminderPlan, since: Date, now: Date): FiredReminder[] {
  const oldest = new Date(now);
  oldest.setDate(oldest.getDate() - KEEP_DAYS);
  const from = since > oldest ? since : oldest;
  const out: FiredReminder[] = [];
  const add = (r: ReminderContent, when: Date) => {
    if (when <= from || when > now) return;
    const at = when.toISOString();
    out.push({ id: `${at}|${r.type}|${r.title}`, type: r.type, title: r.title, body: r.body, route: r.route, ...(r.targetId ? { targetId: r.targetId } : {}), at });
  };

  for (const r of plan.once) add(r, new Date(r.at));
  for (const day = new Date(from.getFullYear(), from.getMonth(), from.getDate()); day <= now; day.setDate(day.getDate() + 1)) {
    for (const r of plan.repeating) {
      if (!r.days.includes(day.getDay())) continue;
      add(r, new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(r.minutes / 60), r.minutes % 60));
    }
  }
  return out;
}

/** Adds newly fired reminders: newest first, no duplicates, old ones dropped. */
export function mergeFired(items: FiredReminder[], fired: FiredReminder[], now: Date): FiredReminder[] {
  const oldest = new Date(now);
  oldest.setDate(oldest.getDate() - KEEP_DAYS);
  const byId = new Map([...items, ...fired].map((i) => [i.id, i]));
  return [...byId.values()]
    .filter((i) => new Date(i.at) >= oldest)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, KEEP_MAX);
}
