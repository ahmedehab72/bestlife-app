import type { Feel, FitnessLevel, MoveLog, MuscleGroup, PlannedMove, PlanSession, SetLog, TrainingLog } from "@/types";

/*
 * Training rules. Pure functions, no AI and no network: the AI may choose the exercises,
 * but the weights, the progression and the rescheduling always come from here.
 */

export const PLAN_WEEKS = 4;
/** The last week is lighter on purpose, so the body recovers. */
export const DELOAD_WEEK = 4;
/** The same muscle comes back every week, so a gap only counts as a break after two. */
const COMEBACK_DAYS = 14;

/* ── dates as "YYYY-MM-DD" keys ─────────── */

const toDate = (key: string) => new Date(`${key}T12:00:00`);
const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDaysKey = (key: string, days: number) => {
  const d = toDate(key);
  d.setDate(d.getDate() + days);
  return toKey(d);
};
export const weekdayOf = (key: string) => toDate(key).getDay();
export const daysBetween = (from: string, to: string) => Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000);
/** Monday of that date's week. */
const weekStartKey = (key: string) => addDaysKey(key, -((weekdayOf(key) + 6) % 7));

/* ── how much to lift ───────────────────── */

const BODYWEIGHT = ["body only", "other", ""];
export const usesWeight = (equipment: string | undefined) => !BODYWEIGHT.includes((equipment ?? "").toLowerCase());
/** Smallest sensible jump, in kg. Dumbbells count one hand. */
export const weightStep = (equipment: string | undefined) => (/dumbbell|kettlebell/i.test(equipment ?? "") ? 2 : 2.5);

export type Advice = "first" | "up" | "hold" | "down" | "comeback" | "light";
export type Target = {
  sets: number;
  reps: number;
  /** null = no history yet: the user picks a comfortable weight. */
  kg: number | null;
  advice: Advice;
  /** What was done last time, for display. */
  last: SetLog[] | null;
};

const doneSets = (m: MoveLog) => m.log.filter((s) => s.done && s.reps > 0);
const roundDown = (kg: number, step: number) => Math.max(step, Math.floor(kg / step) * step);

type Outcome = { kg: number; reps: number[]; hitTop: boolean; missed: boolean; feel?: Feel; date: string };

function outcome(log: TrainingLog, m: MoveLog): Outcome {
  const done = doneSets(m);
  const kg = Math.max(...done.map((s) => s.kg));
  const reps = done.filter((s) => s.kg === kg).map((s) => s.reps);
  return {
    kg, reps, feel: log.feel, date: log.date,
    hitTop: done.length >= m.sets && done.every((s) => s.kg === kg && s.reps >= m.repsMax),
    missed: done.length < m.sets || done.some((s) => s.reps < m.repsMin),
  };
}

/**
 * Double progression: first add reps until every set reaches the top of the range, then add weight.
 * Two misses in a row lower it; a long break, a light week or a tired day ease off.
 */
export function prescribe(
  move: PlannedMove,
  equipment: string | undefined,
  history: TrainingLog[],
  opts: { today: string; light?: boolean },
): Target {
  const sorted = [...history].sort((a, b) => b.at.localeCompare(a.at));
  const past: { log: TrainingLog; move: MoveLog }[] = [];
  for (const log of sorted) {
    const found = log.moves.find((x) => x.moveId === move.moveId);
    if (found && doneSets(found).length) past.push({ log, move: found });
  }
  const sets = opts.light ? Math.max(2, move.sets - 1) : move.sets;
  const real = past.filter((p) => !p.log.light);
  const last = past.length ? doneSets(past[0].move) : null;
  // Only light sessions so far: their weight is still a better start than nothing.
  const base = real[0] ?? past[0];
  if (!base) return { sets, reps: move.repsMin, kg: usesWeight(equipment) ? null : 0, advice: opts.light ? "light" : "first", last };

  const now = outcome(base.log, base.move);
  const weighted = usesWeight(equipment) && now.kg > 0;
  const step = weightStep(equipment);
  const lowest = Math.min(...now.reps);
  const ease = (advice: Advice): Target => ({ sets, reps: move.repsMin, kg: weighted ? roundDown(now.kg * 0.9, step) : 0, advice, last });

  if (opts.light) return ease("light");
  if (daysBetween(past[0].log.date, opts.today) > COMEBACK_DAYS) return ease("comeback");

  const before = real[1] ? outcome(real[1].log, real[1].move) : null;
  if (now.missed && before?.missed && before.kg === now.kg) return ease("down");

  if (now.hitTop && now.feel !== "hard") {
    return weighted
      ? { sets, reps: move.repsMin, kg: now.kg + step, advice: "up", last }
      : { sets, reps: lowest + (move.unit === "sec" ? 5 : 1), kg: 0, advice: "up", last };
  }
  const next = now.missed || now.feel === "hard" ? Math.max(move.repsMin, Math.min(lowest, move.repsMax)) : Math.min(move.repsMax, lowest + 1);
  return { sets, reps: next, kg: weighted ? now.kg : 0, advice: "hold", last };
}

/* ── session length ─────────────────────── */

const SET_SECONDS = 40;
const SETUP_SECONDS = 60;
export const sessionMinutes = (moves: PlannedMove[]) =>
  Math.round(moves.reduce((sum, m) => sum + SETUP_SECONDS + m.sets * ((m.unit === "sec" ? m.repsMax : SET_SECONDS) + m.rest), 0) / 60);

/** Drops the last (least important) exercises until it fits, but always keeps two. */
export function fitMinutes(moves: PlannedMove[], minutes: number): PlannedMove[] {
  const out = [...moves];
  while (out.length > 2 && sessionMinutes(out) > minutes) out.pop();
  return out;
}

/* ── building the month ─────────────────── */

export type DayTemplate = { title: string; muscles: MuscleGroup[]; moves: PlannedMove[] };

const SPLITS: Record<number, MuscleGroup[][]> = {
  1: [["chest", "back", "legs"]],
  2: [["chest", "back", "shoulders"], ["legs", "arms", "core"]],
  3: [["chest", "arms"], ["back", "core"], ["legs", "shoulders"]],
  4: [["chest", "core"], ["back"], ["legs"], ["shoulders", "arms"]],
  5: [["chest"], ["back"], ["legs"], ["shoulders"], ["arms", "core"]],
  6: [["chest"], ["back"], ["legs"], ["shoulders"], ["arms"], ["core"]],
};

/** Which muscles to train on each training day of the week. `avoid` (injury) removes a muscle completely. */
export function defaultSplit(daysPerWeek: number, avoid: MuscleGroup[] = []): MuscleGroup[][] {
  const split = SPLITS[Math.min(6, Math.max(1, daysPerWeek))];
  const allowed = split.flat().filter((m) => !avoid.includes(m));
  if (!allowed.length) return [];
  let i = 0;
  return split.map((day) => {
    const keep = day.filter((m) => !avoid.includes(m));
    return keep.length ? keep : [allowed[i++ % allowed.length]];
  });
}

/** 1 muscle → its 5 exercises, 2 → 3 + 2, 3 → 2 + 2 + 1. */
const SHARE = [[5], [3, 2], [2, 2, 1]];

export function dayTemplate(
  muscles: MuscleGroup[],
  days: Record<MuscleGroup, PlannedMove[]>,
  label: Record<MuscleGroup, string>,
  level: FitnessLevel,
  minutes: number,
): DayTemplate {
  const share = SHARE[Math.min(muscles.length, 3) - 1];
  const moves = muscles.slice(0, 3).flatMap((m, i) => days[m].slice(0, share[i]));
  // Advanced lifters get a fourth set on the first two exercises.
  const levelled = moves.map((m, i) => (level === "advanced" && i < 2 ? { ...m, sets: Math.max(4, m.sets) } : m));
  return { title: muscles.map((m) => label[m]).join(" & "), muscles, moves: fitMinutes(levelled, minutes) };
}

/** Lays the weekly templates on the calendar for four weeks, starting from `startDate`. */
export function buildSessions(week: DayTemplate[], weekdays: number[], startDate: string, newId: () => string): PlanSession[] {
  const out: PlanSession[] = [];
  if (!week.length || !weekdays.length) return out;
  const total = PLAN_WEEKS * week.length;
  for (let date = startDate; out.length < total; date = addDaysKey(date, 1)) {
    if (!weekdays.includes(weekdayOf(date))) continue;
    const t = week[out.length % week.length];
    out.push({ id: newId(), week: Math.floor(out.length / week.length) + 1, date, title: t.title, muscles: t.muscles, moves: t.moves, done: false });
  }
  return out;
}

/**
 * Missed sessions are never "late": everything not done yet slides, in order, onto the coming training days.
 * Returns the same array when nothing has to move.
 */
export function slideSessions(sessions: PlanSession[], weekdays: number[], from: string): PlanSession[] {
  const open = sessions.filter((s) => !s.done).sort((a, b) => a.date.localeCompare(b.date));
  if (!open.length || !weekdays.length || open[0].date >= from) return sessions;
  const taken = new Set(sessions.filter((s) => s.done).map((s) => s.date));
  const moved = new Map<string, string>();
  let date = from;
  for (const s of open) {
    while (!weekdays.includes(weekdayOf(date)) || taken.has(date)) date = addDaysKey(date, 1);
    moved.set(s.id, date);
    date = addDaysKey(date, 1);
  }
  return sessions.map((s) => (moved.has(s.id) ? { ...s, date: moved.get(s.id)! } : s));
}

/* ── results ────────────────────────────── */

/** Total weight moved (kg × reps). */
export const volume = (moves: MoveLog[]) => Math.round(moves.reduce((sum, m) => sum + doneSets(m).reduce((a, s) => a + s.kg * s.reps, 0), 0));
export const setsDone = (moves: MoveLog[]) => moves.reduce((n, m) => n + doneSets(m).length, 0);

/**
 * Change in volume against the last time each exercise was done, counting only exercises present in both.
 * null when there is nothing to compare with.
 */
export function compareWithLast(log: TrainingLog, history: TrainingLog[]): number | null {
  const older = history.filter((h) => h.id !== log.id && h.at < log.at && !h.light).sort((a, b) => b.at.localeCompare(a.at));
  let now = 0;
  let before = 0;
  for (const m of log.moves) {
    const current = volume([m]);
    const prev = older.map((h) => h.moves.find((x) => x.moveId === m.moveId)).find((x) => x && volume([x]) > 0);
    if (!current || !prev) continue;
    now += current;
    before += volume([prev]);
  }
  return before ? Math.round(((now - before) / before) * 100) : null;
}

/** Exercises whose heaviest weight beats everything before this workout. */
export function records(log: TrainingLog, history: TrainingLog[]): { name: string; kg: number }[] {
  const top = (m: MoveLog) => Math.max(0, ...doneSets(m).map((s) => s.kg));
  return log.moves.flatMap((m) => {
    const past = history.filter((h) => h.id !== log.id && h.at < log.at).flatMap((h) => h.moves.filter((x) => x.moveId === m.moveId)).map(top);
    const kg = top(m);
    return past.length && kg > Math.max(...past) ? [{ name: m.name, kg }] : [];
  });
}

/** Rough calories for lifting weights (MET 5). */
export const strengthKcal = (bodyKg: number, seconds: number) => Math.round((5 * bodyKg * seconds) / 3600);

/** Weekly streak: weeks in a row with at least `target` workouts. The current week never breaks it. */
export function weeklyStreak(logs: { date: string }[], target: number, today: string): { weeks: number; thisWeek: number } {
  const days = new Map<string, Set<string>>();
  for (const l of logs) {
    const w = weekStartKey(l.date);
    days.set(w, (days.get(w) ?? new Set()).add(l.date));
  }
  const count = (w: string) => days.get(w)?.size ?? 0;
  const current = weekStartKey(today);
  let weeks = target > 0 && count(current) >= target ? 1 : 0;
  for (let w = addDaysKey(current, -7); target > 0 && count(w) >= target; w = addDaysKey(w, -7)) weeks++;
  return { weeks, thisWeek: count(current) };
}
