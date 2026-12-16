import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, SkipForward } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import { Alert, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Photo } from "@/components/photo";
import { Button, Icon, ProgressRing, Text } from "@/components/ui";
import { exerciseImage } from "@/data/exercises";
import { MoveMedia } from "@/features/moves/move-media";
import { useExerciseLookup, useMoves } from "@/lib/catalog";
import { getRoutine } from "@/data/routines";
import { useWorkoutClock } from "@/features/train/use-workout-clock";
import { haptics } from "@/lib/haptics";

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

export default function WorkoutPlayer() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const getExercise = useExerciseLookup();
  const exercise = getExercise(id);
  const library = useMoves();

  const routine = useMemo(() => (exercise ? getRoutine(exercise, library) : []), [exercise, library]);
  const ends = useMemo(
    () => routine.reduce<number[]>((acc, m) => [...acc, (acc[acc.length - 1] ?? 0) + m.seconds * 1000], []),
    [routine],
  );
  const totalMs = ends[ends.length - 1] ?? 0;

  const { elapsed, running, pause, resume, seek } = useWorkoutClock(totalMs);

  const finished = totalMs > 0 && elapsed >= totalMs;
  const index = Math.min(
    ends.findIndex((end) => elapsed < end) === -1 ? routine.length - 1 : ends.findIndex((end) => elapsed < end),
    routine.length - 1,
  );

  const complete = (ms: number) =>
    router.replace({ pathname: "/workout/[id]/complete", params: { id, seconds: String(Math.round(ms / 1000)) } });

  useEffect(() => {
    if (finished) {
      haptics.success();
      complete(totalMs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  // Buzz at each new segment.
  useEffect(() => {
    if (elapsed > 0) haptics.tap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!exercise || routine.length === 0) return null;

  const move = routine[index];
  const start = index === 0 ? 0 : ends[index - 1];
  const segMs = move.seconds * 1000;
  const remaining = Math.max(0, Math.ceil((ends[index] - elapsed) / 1000));
  const works = routine.filter((m) => m.kind === "work");
  const workNumber = routine.slice(0, index + 1).filter((m) => m.kind === "work").length;
  const upNext = routine.slice(index + 1).find((m) => m.kind === "work");
  // While resting, show the move that comes next so you can get ready for it.
  const shown = move.kind === "rest" ? upNext : move;
  const libMove = library.find((x) => x.id === shown?.moveId);
  const upNextMove = library.find((x) => x.id === upNext?.moveId);

  const stop = () => {
    pause();
    const spent = elapsed;
    Alert.alert("End workout?", "You can save what you've done so far.", [
      { text: "Keep going", style: "cancel", onPress: resume },
      { text: "Discard", style: "destructive", onPress: () => router.dismissAll() },
      { text: "Save progress", onPress: () => complete(spent) },
    ]);
  };

  const totalRemaining = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
  const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <View className="flex-1 bg-background">
      <View>
        {libMove ? (
          <MoveMedia move={libMove} className="h-[260px] w-full rounded-b-[36px]" />
        ) : (
          <Photo name={exerciseImage(exercise)} className="h-[260px] w-full rounded-b-[36px] bg-line" />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={stop}
          style={{ top: insets.top + 8 }}
          className="absolute left-5 size-11 items-center justify-center rounded-full bg-surface/90 active:opacity-70"
        >
          <Icon icon={ChevronLeft} size={22} />
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-between px-5 pb-4 pt-5">
        <View className="items-center gap-1">
          <Text variant="caption" tone="muted">
            Exercise {workNumber}/{works.length}
          </Text>
          <Text variant="h2" className="text-center">
            {move.kind === "rest" ? "Rest" : move.name}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={running ? "Pause" : "Resume"}
          onPress={() => {
            haptics.tap();
            if (running) pause();
            else resume();
          }}
        >
          <ProgressRing
            size={170}
            strokeWidth={12}
            rings={[{ progress: (elapsed - start) / segMs, color: move.kind === "work" ? "pink" : "sage" }]}
          >
            <View className="items-center">
              <Text variant="display">{mmss(remaining)}</Text>
              <Text variant="caption" tone="muted">
                {running ? "Tap to pause" : "Paused"}
              </Text>
            </View>
          </ProgressRing>
        </Pressable>

        <Text variant="label" tone="muted">
          Total remaining {mmss(totalRemaining)}
        </Text>

        <View className="w-full flex-row gap-3">
          <Button label="Stop" variant="secondary" className="flex-1" onPress={stop} />
          <Button label="Next Training" className="flex-1" icon={SkipForward} onPress={() => seek(ends[index])} />
        </View>

        {upNext ? (
          <View className="w-full gap-2">
            <Text variant="label">Up Next</Text>
            <View className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-3">
              {upNextMove ? <MoveMedia move={upNextMove} className="size-14 rounded-2xl" /> : <Photo name={exerciseImage(exercise)} className="size-14 rounded-2xl bg-line" />}
              <View className="flex-1 gap-0.5">
                <Text variant="label" numberOfLines={1}>
                  {upNext.name}
                </Text>
                <Text variant="caption" tone="muted">
                  {upNext.seconds}s | {LEVEL_LABEL[exercise.level]}
                </Text>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

