import { useMemo } from "react";

import { getDrinkType } from "@/data/drinks";
import { emptyDay } from "@/data/history";
import { addDays, toDateKey } from "@/lib/date";
import { adjustedWaterGoal } from "@/lib/goals";
import type { DailyLog, Goals, Macros } from "@/types";

import { useDailyLog } from "./daily-log";
import { useGoals } from "./goals";

/* ── Pure helpers (usable anywhere, easy to test) ───────────── */

export type DayTotals = {
  /** Raw volume drunk. */
  waterMl: number;
  /** Volume after hydration factors (coffee 80%, tea 95% …). */
  hydrationMl: number;
  caffeineMg: number;
  caloriesIn: number;
  caloriesOut: number;
  macros: Macros;
  workoutMinutes: number;
  steps: number;
};

export function dayTotals(day: DailyLog): DayTotals {
  let waterMl = 0;
  let hydrationMl = 0;
  let caffeineMg = 0;
  for (const d of day.drinks) {
    const type = getDrinkType(d.typeId);
    waterMl += d.amountMl;
    hydrationMl += d.amountMl * (type?.hydration ?? 1);
    caffeineMg += (d.amountMl / 100) * (type?.caffeinePer100ml ?? 0);
  }

  const macros: Macros = { protein: 0, carbs: 0, fat: 0 };
  let caloriesIn = 0;
  for (const m of day.meals) {
    caloriesIn += m.calories;
    macros.protein += m.macros.protein;
    macros.carbs += m.macros.carbs;
    macros.fat += m.macros.fat;
  }

  return {
    waterMl,
    hydrationMl: Math.round(hydrationMl),
    caffeineMg: Math.round(caffeineMg),
    caloriesIn,
    caloriesOut: day.workouts.reduce((sum, w) => sum + w.kcal, 0),
    macros,
    workoutMinutes: day.workouts.reduce((sum, w) => sum + w.durationMin, 0),
    steps: day.steps,
  };
}

/** 0–1 progress toward a goal (clamped). */
export const ratio = (value: number, goal: number) => (goal > 0 ? Math.min(1, value / goal) : 0);

/** Water goal for the day, including the +500ml/hour-of-training bonus. */
export function dayWaterGoal(goals: Goals, day: DailyLog): number {
  return adjustedWaterGoal(goals.waterMl, dayTotals(day).workoutMinutes);
}

/** Hydration must reach this share of the day's water goal. */
export const STREAK_THRESHOLD = 0.8;

/**
 * A day counts toward the streak when you: reached the water goal (≥ 80%), kept food within
 * your limit (logged something, and not more than goal + burned + 10%), and either trained
 * or got ≥ 70% of your step goal.
 */
export function dayQualifies(day: DailyLog | undefined, goals: Goals): boolean {
  if (!day) return false;
  const t = dayTotals(day);
  const water = t.hydrationMl >= dayWaterGoal(goals, day) * STREAK_THRESHOLD;
  const food = t.caloriesIn > 0 && t.caloriesIn <= (goals.calories + t.caloriesOut) * 1.1;
  const active = t.workoutMinutes > 0 || t.steps >= goals.steps * 0.7;
  return water && food && active;
}

/** Longest and current run of qualifying days. Today may still be in progress. */
export function calcStreaks(
  logs: Record<string, DailyLog>,
  goals: Goals,
  today: Date = new Date(),
): { current: number; best: number } {
  const qualifies = (d: Date) => dayQualifies(logs[toDateKey(d)], goals);

  let cursor = today;
  if (!qualifies(cursor)) cursor = addDays(cursor, -1);
  let current = 0;
  while (qualifies(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  const dates = Object.keys(logs).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of dates) {
    const d = new Date(`${key}T12:00:00`);
    const consecutive = prev !== null && Math.round((d.getTime() - prev.getTime()) / 86_400_000) === 1;
    run = dayQualifies(logs[key], goals) ? (consecutive || run === 0 ? run + 1 : 1) : 0;
    best = Math.max(best, run);
    prev = d;
  }
  return { current, best: Math.max(best, current) };
}

export const calcStreak = (logs: Record<string, DailyLog>, goals: Goals, today?: Date) =>
  calcStreaks(logs, goals, today).current;

/* ── Hooks ──────────────────────────────────────────────────── */

/** A single day's log (empty if nothing was logged). Defaults to today. */
export function useDayLog(date: string = toDateKey()): DailyLog {
  const day = useDailyLog((s) => s.logs[date]);
  return useMemo(() => day ?? emptyDay(date), [day, date]);
}

/** Today's totals and progress against the user's goals. */
export function useTodaySummary() {
  const day = useDayLog();
  const goals = useGoals((s) => s.goals);
  return useMemo(() => {
    const totals = dayTotals(day);
    if (!goals) return { day, totals, goals: null, progress: null };
    const waterGoal = dayWaterGoal(goals, day);
    return {
      day,
      totals,
      goals: { ...goals, waterMl: waterGoal },
      progress: {
        water: ratio(totals.hydrationMl, waterGoal),
        calories: ratio(totals.caloriesIn, goals.calories),
        steps: ratio(totals.steps, goals.steps),
        workout: ratio(totals.workoutMinutes, goals.workoutMinutes),
      },
    };
  }, [day, goals]);
}

export function useStreaks() {
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  return useMemo(() => (goals ? calcStreaks(logs, goals) : { current: 0, best: 0 }), [logs, goals]);
}

export function useStreak(): number {
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  return useMemo(() => (goals ? calcStreak(logs, goals) : 0), [logs, goals]);
}
