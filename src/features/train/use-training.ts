import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import { Alert } from "react-native";

import { GYM_DAYS } from "@/data/gym-days";
import { findMove, useMoves } from "@/lib/catalog";
import { toDateKey } from "@/lib/date";
import { DELOAD_WEEK, prescribe, usesWeight, weeklyStreak, type Advice, type Target } from "@/lib/training";
import { useTraining } from "@/store/training";
import type { MoveLog, MuscleGroup, PlannedMove, PlanSession } from "@/types";

export const ADVICE_TEXT: Record<Advice, string> = {
  first: "First time: pick a weight you can control",
  up: "You're ready for more",
  hold: "Same weight, aim for one more rep",
  down: "A little lighter to get your form back",
  comeback: "Easing you back in",
  light: "Lighter on purpose to recover",
};

/** "3 × 8–12" or "3 × 30–60 s". */
export const rangeLabel = (m: PlannedMove) => `${m.sets} × ${m.repsMin === m.repsMax ? m.repsMin : `${m.repsMin}–${m.repsMax}`}${m.unit === "sec" ? " s" : ""}`;

export const isDeload = (s: PlanSession | undefined) => s?.week === DELOAD_WEEK;

/** Today's target (weight, reps and why) for a list of moves. */
export function useTargets(moves: PlannedMove[], light: boolean): Target[] {
  const logs = useTraining((s) => s.logs);
  const library = useMoves();
  return useMemo(
    () => moves.map((m) => prescribe(m, library.find((x) => x.id === m.moveId)?.equipment, logs, { today: toDateKey(), light })),
    [moves, library, logs, light],
  );
}

/** The plan seen from today: today's session, the next one, and the weekly streak. Slides missed sessions forward. */
export function usePlanToday() {
  const plan = useTraining((s) => s.plan);
  const logs = useTraining((s) => s.logs);
  const catchUp = useTraining((s) => s.catchUp);
  const today = toDateKey();

  useEffect(() => catchUp(), [catchUp, today, plan?.id]);

  return useMemo(() => {
    const open = (plan?.sessions ?? []).filter((s) => !s.done).sort((a, b) => a.date.localeCompare(b.date));
    return {
      plan,
      today: open.find((s) => s.date === today),
      doneToday: logs.find((l) => l.date === today),
      next: open.find((s) => s.date > today),
      finished: !!plan && open.length === 0,
      streak: weeklyStreak(logs, plan?.weekdays.length ?? 0, today),
    };
  }, [plan, logs, today]);
}

export const catalogIdFor = (muscles: MuscleGroup[]) => GYM_DAYS[muscles[0] ?? "chest"].id;

/** Starts a strength workout with its targets filled in, and asks first if another one is still open. */
export function useStartWorkout() {
  const router = useRouter();
  return (w: { title: string; exerciseId: string; planSessionId?: string; moves: PlannedMove[]; light: boolean }) => {
    const begin = () => {
      const { logs, start } = useTraining.getState();
      const moves = w.moves.map((m): MoveLog => {
        const equipment = findMove(m.moveId)?.equipment;
        const t = prescribe(m, equipment, logs, { today: toDateKey(), light: w.light });
        // An empty Olympic bar weighs 20 kg, so it's the natural first try.
        const kg = t.kg ?? (usesWeight(equipment) && /barbell/i.test(equipment ?? "") ? 20 : 0);
        return { ...m, sets: t.sets, log: Array.from({ length: t.sets }, () => ({ kg, reps: t.reps, done: false })) };
      });
      start({ title: w.title, exerciseId: w.exerciseId, planSessionId: w.planSessionId, light: w.light, moves });
      router.push("/training/player");
    };
    const open = useTraining.getState().active;
    if (!open) return begin();
    Alert.alert("Workout in progress", `You haven't finished "${open.title}" yet.`, [
      { text: "Continue it", onPress: () => router.push("/training/player") },
      { text: "Start new", style: "destructive", onPress: begin },
      { text: "Cancel", style: "cancel" },
    ]);
  };
}
