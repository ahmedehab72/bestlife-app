import { useRouter } from "expo-router";
import { Clock, Flame } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Icon, Text } from "@/components/ui";
import { haptics } from "@/lib/haptics";
import type { Exercise } from "@/types";

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

/** Tappable workout summary → opens the workout detail. */
export function WorkoutCard({ exercise }: { exercise: Exercise }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        haptics.tap();
        router.push({ pathname: "/workout/[id]", params: { id: exercise.id } });
      }}
      className="gap-3 rounded-card border border-line bg-surface p-4 active:bg-line/30"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text variant="h3">{exercise.name}</Text>
          <Text variant="bodySm" tone="muted" numberOfLines={2}>
            {exercise.description}
          </Text>
        </View>
        <View className="rounded-full bg-pink-soft px-3 py-1">
          <Text variant="caption">{LEVEL_LABEL[exercise.level]}</Text>
        </View>
      </View>
      <View className="flex-row gap-4">
        <View className="flex-row items-center gap-1.5">
          <Icon icon={Clock} size={16} color="muted" />
          <Text variant="label" tone="muted">
            {exercise.durationMin} min
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Icon icon={Flame} size={16} color="muted" />
          <Text variant="label" tone="muted">
            {exercise.kcal} kcal
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
