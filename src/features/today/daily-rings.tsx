import { Droplet, Dumbbell, Footprints, Utensils } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

import { Card, Icon, ProgressRing, Text } from "@/components/ui";
import type { ColorToken } from "@/lib/use-color";
import { useTodaySummary } from "@/store/selectors";
import { useUnits } from "@/store/settings";

type Row = { label: string; value: string; goal: string; icon: LucideIcon; color: ColorToken };

/** Four nested rings (food · water · steps · workout) with what they mean on top and a legend underneath. */
export function DailyRings() {
  const { totals, goals, progress } = useTodaySummary();
  const { vol, volNum } = useUnits();
  if (!goals || !progress) return null;

  const left = Math.max(0, goals.calories - totals.caloriesIn);

  const rows: Row[] = [
    { label: "Food", value: `${totals.caloriesIn}`, goal: `${goals.calories} kcal`, icon: Utensils, color: "food" },
    { label: "Water", value: `${volNum(totals.hydrationMl)}`, goal: vol(goals.waterMl), icon: Droplet, color: "water" },
    { label: "Steps", value: totals.steps.toLocaleString("en-US"), goal: goals.steps.toLocaleString("en-US"), icon: Footprints, color: "sage" },
    { label: "Workout", value: `${totals.workoutMinutes}`, goal: `${goals.workoutMinutes} min`, icon: Dumbbell, color: "pink" },
  ];

  return (
    <Card className="gap-5">
      <View className="gap-1">
        <Text variant="h2">Today&apos;s goals</Text>
        <Text variant="bodySm" tone="muted">
          Each ring fills up as you get closer to your daily goal.
        </Text>
      </View>
      <View className="items-center">
        <ProgressRing
          size={196}
          strokeWidth={12}
          gap={6}
          rings={[
            { progress: progress.calories, color: "food" },
            { progress: progress.water, color: "water" },
            { progress: progress.steps, color: "sage" },
            { progress: progress.workout, color: "pink" },
          ]}
        >
          <View className="items-center">
            <Text variant="number">{left}</Text>
            <Text variant="caption" tone="muted">
              kcal left
            </Text>
          </View>
        </ProgressRing>
      </View>

      <View className="flex-row flex-wrap gap-y-3">
        {rows.map((r) => (
          <View key={r.label} className="w-1/2 flex-row items-center gap-2.5">
            <View className="size-9 items-center justify-center rounded-full bg-background">
              <Icon icon={r.icon} size={18} color={r.color} />
            </View>
            <View className="flex-1">
              <Text variant="label">{r.label}</Text>
              <Text variant="caption" tone="muted" className="normal-case tracking-normal">
                {r.value} of {r.goal}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
