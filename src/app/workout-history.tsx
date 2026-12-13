import { Dumbbell } from "lucide-react-native";
import { useMemo } from "react";
import { View } from "react-native";

import { EmptyState, Header, ListRow, Screen } from "@/components/ui";
import { useExerciseLookup } from "@/lib/catalog";
import { useDailyLog } from "@/store/daily-log";

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export default function WorkoutHistory() {
  const getExercise = useExerciseLookup();
  const logs = useDailyLog((s) => s.logs);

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
          {workouts.map((w) => (
            <ListRow
              key={w.id}
              icon={Dumbbell}
              iconTone="pink"
              title={getExercise(w.exerciseId)?.name ?? "Workout"}
              subtitle={`${dateLabel(w.at)} · ${w.durationMin} min`}
              value={`${w.kcal} kcal`}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
