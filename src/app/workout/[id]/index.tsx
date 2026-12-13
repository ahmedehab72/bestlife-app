import { useLocalSearchParams, useRouter } from "expo-router";
import { CalendarDays, Clock, Flame, Play } from "lucide-react-native";
import { View } from "react-native";

import { Button, Card, EmptyState, Header, Icon, Screen, Text } from "@/components/ui";
import { useExerciseLookup } from "@/lib/catalog";
import { getRoutine } from "@/data/routines";

/** Workout detail: summary, what you'll do, Start / Schedule. */
export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const getExercise = useExerciseLookup();
  const exercise = getExercise(id);

  if (!exercise) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Play} title="Workout not found" />
      </Screen>
    );
  }

  const moves = getRoutine(exercise).filter((m) => m.kind === "work");

  return (
    <Screen
      footer={
        <View className="gap-3">
          <Button label="Start" icon={Play} block onPress={() => router.push({ pathname: "/workout/[id]/player", params: { id } })} />
          <Button
            label="Schedule"
            icon={CalendarDays}
            variant="secondary"
            block
            onPress={() => router.push({ pathname: "/schedule", params: { exerciseId: id } })}
          />
        </View>
      }
    >
      <Header />
      <Card tone="dark" className="mb-6 gap-4 p-5">
        <Text variant="caption" className="text-pink-soft">
          {exercise.category.replace("-", " ")}
          {exercise.muscle ? ` · ${exercise.muscle}` : ""}
        </Text>
        <Text variant="h1" tone="inverse">
          {exercise.name}
        </Text>
        <Text className="text-surface/70">{exercise.description}</Text>
        <View className="flex-row gap-5">
          <View className="flex-row items-center gap-1.5">
            <Icon icon={Clock} size={16} color="surface" />
            <Text variant="label" tone="inverse">
              {exercise.durationMin} min
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <Icon icon={Flame} size={16} color="surface" />
            <Text variant="label" tone="inverse">
              {exercise.kcal} kcal
            </Text>
          </View>
        </View>
      </Card>

      <Text variant="h3" className="mb-3">
        {moves.length} exercises
      </Text>
      <View className="gap-2">
        {moves.map((m, i) => (
          <View key={i} className="flex-row items-center gap-3 rounded-control border border-line bg-surface px-4 py-3">
            <Text variant="label" tone="muted" className="w-6">
              {i + 1}
            </Text>
            <Text variant="label" className="flex-1">
              {m.name}
            </Text>
            <Text variant="bodySm" tone="muted">
              {m.seconds}s
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
