import type { CalendarEntry, ScheduledWorkout } from "@/store/prefs";

export type PlannerEntry = CalendarEntry & { scheduledWorkout?: boolean };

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
