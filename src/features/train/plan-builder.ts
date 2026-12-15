import { GYM_DAYS, GYM_MUSCLES, MUSCLE_LABEL } from "@/data/gym-days";
import { findExercise, findMove } from "@/lib/catalog";
import { toDateKey, uid } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import { buildSessions, dayTemplate, defaultSplit, fitMinutes, type DayTemplate } from "@/lib/training";
import type { Exercise, FitnessLevel, MuscleGroup, PlannedMove, TrainingPlan } from "@/types";

/** The strength moves of a catalogue workout (empty for timed workouts such as yoga). */
export function strengthMoves(exercise: Exercise | undefined): PlannedMove[] {
  return (exercise?.moves ?? []).flatMap((m) =>
    m.sets
      ? [{
          moveId: m.moveId, name: findMove(m.moveId)?.name ?? bundledName(m.moveId), focus: m.focus ?? "", sets: m.sets,
          repsMin: m.repsMin ?? 8, repsMax: m.repsMax ?? 12, unit: m.unit ?? "reps", rest: m.rest,
        }]
      : [],
  );
}

const bundledName = (id: string) =>
  Object.values(GYM_DAYS).flatMap((d) => d.moves).find((m) => m.moveId === id)?.name ?? id.replace(/^gym-/, "").replaceAll("-", " ");

/** Each muscle's gym day: the version edited in the dashboard when we have it, else the bundled one. */
function gymDayMoves(): Record<MuscleGroup, PlannedMove[]> {
  return Object.fromEntries(
    GYM_MUSCLES.map((muscle) => {
      const remote = strengthMoves(findExercise(GYM_DAYS[muscle].id));
      return [muscle, remote.length ? remote : GYM_DAYS[muscle].moves];
    }),
  ) as Record<MuscleGroup, PlannedMove[]>;
}

export type PlanInput = {
  weekdays: number[];
  time: string;
  minutes: number;
  reminder: boolean;
  level: FitnessLevel;
  avoid: MuscleGroup[];
  notes: string;
  /** Set when the user chose the muscles of each day themselves (same order as `weekdays`). */
  split?: MuscleGroup[][];
};

type AiWeek = { note: string; days: { muscles: MuscleGroup[]; moves: PlannedMove[] }[] };

async function askAi(input: PlanInput): Promise<{ note: string; week: DayTemplate[] } | null> {
  try {
    const { data, error } = await supabase.functions.invoke<AiWeek>("training-plan", {
      body: { days: input.weekdays.length, minutes: input.minutes, avoid: input.avoid, notes: input.notes },
    });
    if (error || data?.days?.length !== input.weekdays.length) return null;
    return {
      note: data.note,
      week: data.days.map((d) => ({
        title: d.muscles.slice(0, 3).map((m) => MUSCLE_LABEL[m]).join(" & "), muscles: d.muscles, moves: fitMinutes(d.moves, input.minutes),
      })),
    };
  } catch {
    return null;
  }
}

/** Builds the month. With AI it falls back to the ready-made split, so the user always gets a plan. */
export async function createPlan(input: PlanInput, useAi: boolean): Promise<TrainingPlan> {
  const ai = useAi && !input.split ? await askAi(input) : null;
  const moves = gymDayMoves();
  const week = ai?.week ?? (input.split ?? defaultSplit(input.weekdays.length, input.avoid)).map((m) => dayTemplate(m, moves, MUSCLE_LABEL, input.level, input.minutes));
  const startDate = toDateKey();
  return {
    id: uid(),
    source: ai ? "ai" : input.split ? "manual" : "template",
    note: ai?.note ?? "",
    startDate,
    weekdays: input.weekdays,
    time: input.time,
    minutes: input.minutes,
    reminder: input.reminder,
    sessions: buildSessions(week, input.weekdays, startDate, uid),
  };
}
