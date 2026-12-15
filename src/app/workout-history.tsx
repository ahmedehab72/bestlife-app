import { useRouter } from "expo-router";
import { Dumbbell } from "lucide-react-native";
import { useMemo } from "react";
import { View } from "react-native";

import { EmptyState, Header, ListRow, Screen } from "@/components/ui";
import { REMOVED_EXERCISE_NAMES } from "@/data/exercises";
import { useExerciseLookup } from "@/lib/catalog";
import { useDailyLog } from "@/store/daily-log";
import { useTraining } from "@/store/training";

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export default function WorkoutHistory() {
  const getExercise = useExerciseLookup();
  const router = useRouter();
  const logs = useDailyLog((s) => s.logs);
  const gym = useTraining((s) => s.logs);

  const workouts = useMemo(
    () =>
      Object.values(logs)
        .flatMap((d) => d.workouts)
        .sort((a, b) => b.at.localeCompare(a.at)),
    [logs],
  );

  return (
    <Screen className="gap-4">
      <Header title="Workout history" />
      {workouts.length === 0 ? (
        <EmptyState icon={Dumbbell} title="No workouts yet" description="Finish a workout and it will show up here." />
      ) : (
        <View className="gap-2">
          {workouts.map((w) => {
            // A gym workout and its daily-log entry are saved in the same moment.
            const detail = gym.find((g) => Math.abs(Date.parse(g.at) - Date.parse(w.at)) < 2000);
            return (
            <ListRow
              key={w.id}
              onPress={detail ? () => router.push({ pathname: "/training/summary/[id]", params: { id: detail.id } }) : undefined}
              icon={Dumbbell}
              iconTone="pink"
              title={detail?.title ?? getExercise(w.exerciseId)?.name ?? REMOVED_EXERCISE_NAMES[w.exerciseId] ?? "Workout"}
              subtitle={`${dateLabel(w.at)} · ${w.durationMin} min`}
              value={`${w.kcal} kcal`}
            />
            );
          })}
        </View>
      )}
    </Screen>
  );
}
