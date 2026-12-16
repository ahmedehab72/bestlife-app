import { View } from "react-native";

import { Card, ProgressBar, ProgressRing, Text } from "@/components/ui";
import { useTodaySummary } from "@/store/selectors";

/** Today's calories (a ring with the numbers beside it) and macros (three columns) in one calm card. */
export function NutritionProgress() {
  const { totals, goals } = useTodaySummary();
  if (!goals) return null;

  // Remaining = goal − eaten + burned by workouts.
  const remaining = goals.calories - totals.caloriesIn + totals.caloriesOut;
  const allowance = goals.calories + totals.caloriesOut;

  return (
    <View className="gap-3">
      <Text variant="h2">Nutrition progress</Text>
      <Card className="gap-5 p-5">
        <View className="flex-row items-center gap-6">
          <ProgressRing size={132} strokeWidth={12} rings={[{ progress: allowance > 0 ? totals.caloriesIn / allowance : 0, color: "food" }]}>
            <View className="items-center">
              <Text variant="number">{Math.abs(remaining)}</Text>
              <Text variant="caption" tone="muted">
                {remaining >= 0 ? "kcal left" : "kcal over"}
              </Text>
            </View>
          </ProgressRing>
          <View className="flex-1 gap-3">
            <Stat label="Goal" value={goals.calories} />
            <Stat label="Eaten" value={totals.caloriesIn} />
            <Stat label="Burned" value={totals.caloriesOut} />
          </View>
        </View>

        <View className="h-px bg-line" />

        <View className="flex-row gap-4">
          <Macro label="Protein" value={totals.macros.protein} goal={goals.macros.protein} color="pink" />
          <Macro label="Carbs" value={totals.macros.carbs} goal={goals.macros.carbs} color="food" />
          <Macro label="Fat" value={totals.macros.fat} goal={goals.macros.fat} color="sage" />
        </View>
      </Card>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View className="flex-row items-baseline justify-between">
      <Text variant="bodySm" tone="muted">
        {label}
      </Text>
      <Text variant="h3">
        {value} <Text variant="caption" tone="muted">kcal</Text>
      </Text>
    </View>
  );
}

function Macro({ label, value, goal, color }: { label: string; value: number; goal: number; color: "pink" | "food" | "sage" }) {
  return (
    <View className="flex-1 gap-2">
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="label">
        {value}
        <Text variant="bodySm" tone="muted">
          {" "}
          / {goal} g
        </Text>
      </Text>
      <ProgressBar progress={goal > 0 ? Math.min(1, value / goal) : 0} color={color} />
    </View>
  );
}
