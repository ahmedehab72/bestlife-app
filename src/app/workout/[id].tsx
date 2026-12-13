import { useLocalSearchParams, useRouter } from "expo-router";

import { Button, Screen, Text } from "@/components/ui";
import { getExercise } from "@/data/exercises";
import { useDailyLog } from "@/store/daily-log";

/** Placeholder full-screen route — the real player is built in docs/plan/06. */
export default function Workout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const addWorkout = useDailyLog((s) => s.addWorkout);
  const exercise = getExercise(id);

  return (
    <Screen className="gap-4 pt-6">
      <Text variant="h1">{exercise?.name ?? "Workout not found"}</Text>
      {exercise ? <Text tone="muted">{exercise.description}</Text> : null}
      {exercise ? (
        <Button
          label="Finish workout"
          block
          onPress={() => {
            addWorkout({ exerciseId: exercise.id, durationMin: exercise.durationMin, kcal: exercise.kcal });
            router.back();
          }}
        />
      ) : null}
      <Button label="Close" variant="ghost" block onPress={() => router.back()} />
    </Screen>
  );
}
