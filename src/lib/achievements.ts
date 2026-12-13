import { dayQualifies, dayTotals, dayWaterGoal } from "@/store/selectors";
import type { DailyLog, Goals } from "@/types";

export type Achievement = {
  id: string;
  title: string;
  description: string;
  value: number;
  target: number;
  unlocked: boolean;
};

/** Mock achievement rules, computed from the whole log history. */
export function computeAchievements(
  logs: Record<string, DailyLog>,
  goals: Goals,
  bestStreak: number,
): Achievement[] {
  const days = Object.values(logs);
  const totals = days.map((d) => ({ d, t: dayTotals(d) }));

  const drinksLogged = days.reduce((n, d) => n + d.drinks.length, 0);
  const waterGoalDays = totals.filter(({ d, t }) => t.hydrationMl >= dayWaterGoal(goals, d)).length;
  const workouts = days.reduce((n, d) => n + d.workouts.length, 0);
  const stepDays = totals.filter(({ t }) => t.steps >= goals.steps).length;
  const goodFoodDays = totals.filter(({ t }) => t.caloriesIn > 0 && t.caloriesIn <= (goals.calories + t.caloriesOut) * 1.1).length;
  const perfectDays = days.filter((d) => dayQualifies(d, goals)).length;

  const make = (id: string, title: string, description: string, value: number, target: number): Achievement => ({
    id,
    title,
    description,
    value: Math.min(value, target),
    target,
    unlocked: value >= target,
  });

  return [
    make("first-sip", "First sip", "Log your first drink", drinksLogged, 1),
    make("hydro-7", "Hydration hero", "Reach your water goal on 7 days", waterGoalDays, 7),
    make("first-workout", "Getting started", "Finish your first workout", workouts, 1),
    make("workouts-10", "Workout warrior", "Finish 10 workouts", workouts, 10),
    make("streak-3", "On a roll", "Keep a 3-day streak", bestStreak, 3),
    make("streak-7", "Week warrior", "Keep a 7-day streak", bestStreak, 7),
    make("steps-5", "Step master", "Hit your step goal on 5 days", stepDays, 5),
    make("food-10", "Balanced eater", "Stay within your calories on 10 days", goodFoodDays, 10),
    make("perfect-5", "Perfect days", "Have 5 perfect days", perfectDays, 5),
  ];
}
