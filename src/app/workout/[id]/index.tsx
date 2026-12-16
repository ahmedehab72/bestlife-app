import { useLocalSearchParams, useRouter } from "expo-router";
import { CalendarDays, Clock, Flame, Play } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, View } from "react-native";

import { Photo } from "@/components/photo";
import { Button, Card, EmptyState, Header, Icon, Screen, Text } from "@/components/ui";
import { MoveMedia } from "@/features/moves/move-media";
import { useExerciseLookup, useMoves } from "@/lib/catalog";
import { exerciseImage } from "@/data/exercises";
import { getRoutine } from "@/data/routines";
import { strengthMoves } from "@/features/train/plan-builder";
import { StrengthMoveRow } from "@/features/train/strength-move-row";
import { useStartWorkout, useTargets } from "@/features/train/use-training";

/** Workout detail: summary, what you'll do, Start / Schedule. */
export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const getExercise = useExerciseLookup();
  const exercise = getExercise(id);
  const library = useMoves();
  const startWorkout = useStartWorkout();
  // Gym days have sets and reps: they use the set-by-set player instead of the timer.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const strength = useMemo(() => strengthMoves(exercise), [exercise, library]);
  const targets = useTargets(strength, false);

  if (!exercise) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Play} title="Workout not found" />
      </Screen>
    );
  }

  const moves = getRoutine(exercise, library).filter((m) => m.kind === "work");

  const start = () =>
    strength.length
      ? startWorkout({ title: exercise.name, exerciseId: exercise.id, moves: strength, light: false })
      : router.push({ pathname: "/workout/[id]/player", params: { id } });

  return (
    <Screen
      footer={
        <View className="gap-3">
          <Button label="Start" icon={Play} block onPress={start} />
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
      <Photo name={exerciseImage(exercise)} className="mb-3 h-[200px] w-full rounded-[28px] bg-line" />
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
        {strength.length || moves.length} {(strength.length || moves.length) === 1 ? "exercise" : "exercises"}
      </Text>
      <View className="gap-2">
        {strength.map((m, i) => (
          <StrengthMoveRow key={m.moveId} move={m} target={targets[i]} />
        ))}
        {(strength.length ? [] : moves).map((m, i) => {
          const lib = library.find((x) => x.id === m.moveId);
          return (
            <Pressable
              key={i}
              disabled={!lib}
              accessibilityRole="button"
              accessibilityLabel={m.name}
              onPress={() => lib && router.push({ pathname: "/move/[id]", params: { id: lib.id } })}
              className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-3 active:bg-line/30"
            >
              {lib ? <MoveMedia move={lib} className="size-[72px] rounded-2xl" /> : <Text variant="label" tone="muted" className="w-6 text-center">{i + 1}</Text>}
              <View className="flex-1 gap-0.5">
                <Text variant="label" numberOfLines={2}>
                  {m.name}
                </Text>
                {lib ? (
                  <Text variant="caption" tone="muted" numberOfLines={1} className="normal-case tracking-normal">
                    {lib.primaryMuscles.join(", ") || lib.equipment}
                  </Text>
                ) : null}
              </View>
              <Text variant="bodySm" tone="muted">
                {m.seconds}s
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
