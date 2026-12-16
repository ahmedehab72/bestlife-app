import { View } from "react-native";

import { Card, ProgressBar, Text } from "@/components/ui";
import { useTodaySummary } from "@/store/selectors";

/** Today's calories and macros in one card. */
export function NutritionProgress() {
  const { totals, goals } = useTodaySummary();
  if (!goals) return null;

  // Remaining = goal − eaten + burned by workouts.
  const remaining = goals.calories - totals.caloriesIn + totals.caloriesOut;
  const allowance = goals.calories + totals.caloriesOut;

  return (
    <View className="gap-3">
      <Text variant="h2">Nutrition progress</Text>
      <Card tone="dark" className="gap-5 p-5">
        <View className="items-center">
          <Text variant="display" tone="inverse">
            {Math.abs(remaining)}
          </Text>
          <Text variant="caption" className="text-surface/70">
            {remaining >= 0 ? "kcal remaining" : "kcal over"}
          </Text>
        </View>
        <ProgressBar progress={allowance > 0 ? totals.caloriesIn / allowance : 0} color="food" />
        <View className="flex-row justify-between">
          <Stat label="Goal" value={goals.calories} />
          <Stat label="Food" value={totals.caloriesIn} />
          <Stat label="Burned" value={totals.caloriesOut} />
        </View>

        <View className="h-px bg-surface/20" />

        <View className="gap-4">
          <MacroRow label="Protein" value={totals.macros.protein} goal={goals.macros.protein} color="pink" />
          <MacroRow label="Carbs" value={totals.macros.carbs} goal={goals.macros.carbs} color="food" />
          <MacroRow label="Fat" value={totals.macros.fat} goal={goals.macros.fat} color="sage" />
        </View>
      </Card>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View className="items-center">
      <Text variant="h3" tone="inverse">
        {value}
      </Text>
      <Text variant="caption" className="text-surface/70">
        {label}
      </Text>
    </View>
  );
}

function MacroRow({ label, value, goal, color }: { label: string; value: number; goal: number; color: "pink" | "food" | "sage" }) {
  return (
    <View className="gap-2">
      <View className="flex-row justify-between">
        <Text variant="label" tone="inverse">
          {label}
        </Text>
        <Text variant="label" className="text-surface/70">
          {value} / {goal} g
        </Text>
      </View>
      <ProgressBar progress={goal > 0 ? Math.min(1, value / goal) : 0} color={color} />
    </View>
  );
}
