import { useRouter } from "expo-router";
import { Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Card, Icon, ProgressBar, Text } from "@/components/ui";
import { getFood } from "@/lib/catalog";
import { useTodaySummary } from "@/store/selectors";
import type { Meal } from "@/types";

import { MEAL_TYPES } from "./meal-types";

export function FoodHome() {
  const router = useRouter();
  const { day, totals, goals } = useTodaySummary();
  const loggedCount = MEAL_TYPES.filter(({ id }) => day.meals.some((meal) => meal.type === id)).length;

  // Remaining = goal − eaten + burned by workouts.
  const remaining = (goals?.calories ?? 0) - totals.caloriesIn + totals.caloriesOut;
  const allowance = (goals?.calories ?? 0) + totals.caloriesOut;

  return (
    <View className="gap-5">
      <View className="gap-3">
        <View className="gap-1">
          <Text variant="h2">Today&apos;s meals</Text>
          <Text variant="bodySm" tone="muted">{loggedCount} of {MEAL_TYPES.length} meal slots logged</Text>
        </View>
        {MEAL_TYPES.map((t) => {
          const meal = day.meals.find((m) => m.type === t.id);
          return (
            <MealCard
              key={t.id}
              label={t.label}
              meal={meal}
              onOpen={() => meal && router.push({ pathname: "/meal/[id]", params: { id: meal.id } })}
              onAdd={() => router.push({ pathname: "/add-food", params: { meal: t.id } })}
            />
          );
        })}
      </View>

      {goals ? (
        <View className="gap-3">
          <Text variant="h3">Nutrition progress</Text>
          <Card tone="dark" className="gap-4 p-5">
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
          </Card>

          <Card className="gap-4">
            <MacroRow label="Protein" value={totals.macros.protein} goal={goals.macros.protein} color="pink" />
            <MacroRow label="Carbs" value={totals.macros.carbs} goal={goals.macros.carbs} color="food" />
            <MacroRow label="Fat" value={totals.macros.fat} goal={goals.macros.fat} color="sage" />
          </Card>
        </View>
      ) : null}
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
        <Text variant="label">{label}</Text>
        <Text variant="label" tone="muted">
          {value} / {goal} g
        </Text>
      </View>
      <ProgressBar progress={goal > 0 ? Math.min(1, value / goal) : 0} color={color} />
    </View>
  );
}

function MealCard({ label, meal, onOpen, onAdd }: { label: string; meal?: Meal; onOpen: () => void; onAdd: () => void }) {
  const names = meal?.items.map((i) => getFood(i.foodId)?.name).filter(Boolean).join(", ");
  return (
    <View className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-4">
      <Pressable accessibilityRole="button" onPress={meal ? onOpen : onAdd} className="flex-1 gap-0.5">
        <Text variant="h3">{label}</Text>
        <Text variant="bodySm" tone="muted" numberOfLines={1}>
          {meal ? [`${meal.calories} kcal`, names].filter(Boolean).join(" · ") : "Choose what to add"}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add to ${label}`}
        onPress={onAdd}
        className="size-11 items-center justify-center rounded-full bg-food-soft active:opacity-70"
      >
        <Icon icon={Plus} size={20} color="forest" />
      </Pressable>
    </View>
  );
}
