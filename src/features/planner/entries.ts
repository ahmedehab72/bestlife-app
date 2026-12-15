import type { CalendarEntry, ScheduledWorkout } from "@/store/prefs";
import type { TrainingPlan } from "@/types";

export type PlannerEntry = CalendarEntry & {
  scheduledWorkout?: boolean;
  /** A session of the monthly gym plan: opens the day screen instead of the editor. */
  planSession?: boolean;
};

/** The gym plan's sessions as planner entries. */
export const planEntries = (plan: TrainingPlan | null): PlannerEntry[] =>
  (plan?.sessions ?? []).map((s) => ({
    id: s.id, kind: "workout", title: s.title, date: s.date, time: plan!.time, reminder: plan!.reminder, completed: s.done, planSession: true,
  }));

export function plannerEntries(
  calendar: CalendarEntry[],
  schedule: ScheduledWorkout[],
  workoutName: (id: string) => string | undefined,
): PlannerEntry[] {
  return [
    ...calendar,
    ...schedule.map((entry): PlannerEntry => ({
      ...entry,
      kind: "workout",
      title: workoutName(entry.exerciseId) ?? "Workout",
      time: entry.time.slice(0, 5),
      completed: entry.completed ?? false,
      scheduledWorkout: true,
    })),
  ];
}
