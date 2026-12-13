import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pause, Play, SkipForward, Square } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import { Alert, Pressable, View } from "react-native";

import { Icon, ProgressRing, Screen, Text } from "@/components/ui";
import { getExercise } from "@/data/exercises";
import { getRoutine } from "@/data/routines";
import { useWorkoutClock } from "@/features/train/use-workout-clock";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

export default function WorkoutPlayer() {
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const exercise = getExercise(id);

  const routine = useMemo(() => (exercise ? getRoutine(exercise) : []), [exercise]);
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

  const stop = () => {
    pause();
    const spent = elapsed;
    Alert.alert("End workout?", "You can save what you've done so far.", [
      { text: "Keep going", style: "cancel", onPress: resume },
      { text: "Discard", style: "destructive", onPress: () => router.dismissAll() },
      { text: "Save progress", onPress: () => complete(spent) },
    ]);
  };

  return (
    <Screen scroll={false} className="items-center justify-between py-6">
      <View className="items-center gap-1">
        <Text variant="caption" tone="muted">
          {exercise.name}
        </Text>
        <Text variant="label" tone="muted">
          Exercise {workNumber}/{works.length}
        </Text>
      </View>

      <View className="items-center gap-8">
        <ProgressRing
          size={260}
          strokeWidth={16}
          rings={[{ progress: (elapsed - start) / segMs, color: move.kind === "work" ? "pink" : "sage" }]}
        >
          <View className="items-center">
            <Text variant="display" className="text-[64px] leading-[72px]">
              {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
            </Text>
          </View>
        </ProgressRing>
        <View className="items-center gap-1">
          <Text variant="h1" className="text-center">
            {move.kind === "rest" ? "Rest" : move.name}
          </Text>
          <Text tone="muted">{upNext ? `Up next: ${upNext.name}` : "Last one — finish strong!"}</Text>
        </View>
      </View>

      <View className="flex-row items-center gap-8">
        <RoundButton label="Stop" icon={Square} onPress={stop} />
        <RoundButton
          label={running ? "Pause" : "Resume"}
          icon={running ? Pause : Play}
          big
          onPress={() => {
            haptics.tap();
            if (running) pause();
            else resume();
          }}
        />
        <RoundButton label="Next" icon={SkipForward} onPress={() => seek(ends[index])} />
      </View>
    </Screen>
  );
}

function RoundButton({ label, icon, onPress, big }: { label: string; icon: typeof Play; onPress: () => void; big?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={cn(
        "items-center justify-center rounded-full active:opacity-80",
        big ? "size-24 bg-pink" : "size-16 border border-line bg-surface",
      )}
    >
      <Icon icon={icon} size={big ? 36 : 24} />
    </Pressable>
  );
}
