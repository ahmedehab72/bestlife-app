import { useLocalSearchParams, useRouter } from "expo-router";
import { Dumbbell, Lightbulb } from "lucide-react-native";
import { View } from "react-native";

import { Button, EmptyState, Header, Icon, Screen, Text } from "@/components/ui";
import { MoveMedia } from "@/features/moves/move-media";
import { useMove } from "@/lib/catalog";

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One exercise: looping GIF, the muscles it targets, equipment, steps and tips. */
export default function MoveDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const move = useMove(id);

  if (!move) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Dumbbell} title="Exercise not found" />
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Back to workout" variant="secondary" block onPress={() => router.back()} />}>
      <Header />
      <MoveMedia animate move={move} className="h-[280px] w-full rounded-[28px]" />

      <View className="mt-5 gap-1">
        <Text variant="caption" tone="accent">
          {move.category.replace("-", " ")} · {LEVEL_LABEL[move.level]}
        </Text>
        <Text variant="h1">{move.name}</Text>
      </View>

      <View className="mt-5 gap-3">
        <Text variant="h3">Targets</Text>
        <View className="flex-row flex-wrap gap-2">
          {move.primaryMuscles.map((m) => (
            <View key={`p-${m}`} className="rounded-full bg-pink px-4 py-2">
              <Text variant="label">{cap(m)}</Text>
            </View>
          ))}
          {move.secondaryMuscles.map((m) => (
            <View key={`s-${m}`} className="rounded-full bg-sage-soft px-4 py-2">
              <Text variant="label">{cap(m)}</Text>
            </View>
          ))}
        </View>
        <View className="flex-row items-center gap-2">
          <Icon icon={Dumbbell} size={16} color="muted" />
          <Text variant="bodySm" tone="muted">
            Equipment: {cap(move.equipment)}
          </Text>
        </View>
      </View>

      {move.instructions.length > 0 ? (
        <View className="mt-6 gap-3">
          <Text variant="h3">How to do it</Text>
          {move.instructions.map((step, i) => (
            <View key={i} className="flex-row gap-3">
              <View className="size-7 items-center justify-center rounded-full bg-forest">
                <Text variant="label" tone="inverse">
                  {i + 1}
                </Text>
              </View>
              <Text className="flex-1">{step}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {move.tips ? (
        <View className="mt-6 flex-row gap-3 rounded-card bg-food-soft p-4">
          <Icon icon={Lightbulb} size={20} color="forest" />
          <Text className="flex-1">{move.tips}</Text>
        </View>
      ) : null}
    </Screen>
  );
}
