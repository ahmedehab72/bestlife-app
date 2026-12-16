import { useLocalSearchParams, useRouter } from "expo-router";
import { Minus, Plus, Trash2, UtensilsCrossed } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { SwipeRow } from "@/components/swipe-row";
import { Button, Card, EmptyState, Header, Icon, Screen, Text, useToast } from "@/components/ui";
import { getFood } from "@/lib/catalog";
import { mealLabel } from "@/features/food/meal-types";
import { useDailyLog } from "@/store/daily-log";

export default function MealDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const logs = useDailyLog((s) => s.logs);

  const found = Object.values(logs)
    .flatMap((d) => d.meals.map((meal) => ({ meal, date: d.date })))
    .find((x) => x.meal.id === id);

  // After deleting the last item the meal disappears — just leave.
  if (!found) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={UtensilsCrossed} title="Meal not found" />
      </Screen>
    );
  }

  const { meal, date } = found;
  const { setMealItems } = useDailyLog.getState();

  const setServings = (foodId: string, servings: number) =>
    setMealItems(meal.id, meal.items.map((it) => (it.foodId === foodId ? { ...it, servings } : it)), date);
  const removeItem = (foodId: string) => {
    setMealItems(meal.id, meal.items.filter((it) => it.foodId !== foodId), date);
    toast.show({ message: `${getFood(foodId)?.name ?? "Food"} removed` });
  };

  return (
    <Screen
      footer={
        <View className="gap-3">
          <Button
            label="Add food"
            icon={Plus}
            block
            onPress={() => router.push({ pathname: "/add-food", params: { meal: meal.type } })}
          />
          <Button
            label="Delete meal"
            icon={Trash2}
            variant="secondary"
            block
            onPress={() => {
              setMealItems(meal.id, [], date);
              toast.show({ message: `${mealLabel(meal.type)} deleted` });
              router.back();
            }}
          />
        </View>
      }
      className="gap-5"
    >
      <Header title={mealLabel(meal.type)} />

      <Card tone="food" className="gap-3">
        <View className="items-center">
          <Text variant="number">{meal.calories}</Text>
          <Text variant="caption" tone="muted">
            kcal
          </Text>
        </View>
        <View className="flex-row justify-around">
          <Text variant="label">{meal.macros.protein} g protein</Text>
          <Text variant="label">{meal.macros.carbs} g carbs</Text>
          <Text variant="label">{meal.macros.fat} g fat</Text>
        </View>
      </Card>

      <View className="gap-2">
        {meal.items.map((it) => {
          const food = getFood(it.foodId);
          if (!food) return null;
          return (
            <SwipeRow key={it.foodId} onDelete={() => removeItem(it.foodId)}>
              <View className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-4">
                <View className="flex-1">
                  <Text variant="label">{food.name}</Text>
                  <Text variant="bodySm" tone="muted">
                    {Math.round(food.calories * it.servings)} kcal
                  </Text>
                </View>
                <Pressable
                  hitSlop={6}
                  accessibilityLabel="Less"
                  onPress={() => (it.servings <= 0.5 ? removeItem(it.foodId) : setServings(it.foodId, it.servings - 0.5))}
                  className="size-9 items-center justify-center rounded-full border border-line"
                >
                  <Icon icon={Minus} size={16} />
                </Pressable>
                <Text variant="label" className="w-8 text-center">
                  {it.servings}
                </Text>
                <Pressable
                  hitSlop={6}
                  accessibilityLabel="More"
                  onPress={() => setServings(it.foodId, it.servings + 0.5)}
                  className="size-9 items-center justify-center rounded-full border border-line"
                >
                  <Icon icon={Plus} size={16} />
                </Pressable>
              </View>
            </SwipeRow>
          );
        })}
      </View>
      <Text variant="bodySm" tone="muted">
        Swipe left on a food to remove it.
      </Text>
    </Screen>
  );
}
