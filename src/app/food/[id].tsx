import { useLocalSearchParams, useRouter } from "expo-router";
import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { Button, Card, Chip, EmptyState, Header, Icon, Screen, Text, useToast } from "@/components/ui";
import { getFood } from "@/data/foods";
import { useNutritionSection } from "@/features/food/nutrition-section";
import { defaultMealType, isMealType, MEAL_TYPES } from "@/features/food/meal-types";
import { haptics } from "@/lib/haptics";
import { useDailyLog } from "@/store/daily-log";
import type { MealType } from "@/types";

const PORTIONS = [0.5, 1, 1.5, 2];

export default function FoodPortion() {
  const { id, meal: mealParam } = useLocalSearchParams<{ id: string; meal?: string }>();
  const router = useRouter();
  const toast = useToast();
  const food = getFood(id);

  const [servings, setServings] = useState(1);
  const [meal, setMeal] = useState<MealType>(isMealType(mealParam) ? mealParam : defaultMealType());

  if (!food) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Minus} title="Food not found" />
      </Screen>
    );
  }

  const n = (v: number) => Math.round(v * servings * 10) / 10;

  const add = () => {
    useDailyLog.getState().addFoodToMeal(meal, food.id, servings);
    useNutritionSection.getState().setSection("food");
    haptics.success();
    toast.show({ message: `Added ${food.name}` });
    router.dismissTo("/nutrition");
  };

  return (
    <Screen footer={<Button label={`Add · ${Math.round(food.calories * servings)} kcal`} block onPress={add} />} className="gap-6">
      <Header />
      <View className="gap-1">
        <Text variant="h1">{food.name}</Text>
        <Text tone="muted">1 serving = {food.serving}</Text>
      </View>

      <View className="items-center gap-4">
        <View className="flex-row items-center gap-6">
          <Pressable
            accessibilityLabel="Less"
            onPress={() => setServings((s) => Math.max(0.5, s - 0.5))}
            className="size-14 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon icon={Minus} size={22} />
          </Pressable>
          <View className="items-center">
            <Text variant="display">{servings}</Text>
            <Text variant="caption" tone="muted">
              {servings === 1 ? "serving" : "servings"}
            </Text>
          </View>
          <Pressable
            accessibilityLabel="More"
            onPress={() => setServings((s) => Math.min(20, s + 0.5))}
            className="size-14 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon icon={Plus} size={22} />
          </Pressable>
        </View>
        <View className="flex-row gap-2">
          {PORTIONS.map((p) => (
            <Chip key={p} label={`${p}×`} selected={servings === p} onPress={() => setServings(p)} />
          ))}
        </View>
      </View>

      <Card tone="food" className="gap-3">
        <View className="items-center">
          <Text variant="number">{Math.round(food.calories * servings)}</Text>
          <Text variant="caption" tone="muted">
            kcal
          </Text>
        </View>
        <View className="flex-row justify-around">
          <Macro label="Protein" value={n(food.protein)} />
          <Macro label="Carbs" value={n(food.carbs)} />
          <Macro label="Fat" value={n(food.fat)} />
        </View>
      </Card>

      <View className="gap-3">
        <Text variant="h3">Add to</Text>
        <View className="flex-row flex-wrap gap-2">
          {MEAL_TYPES.map((m) => (
            <Chip key={m.id} label={m.label} selected={meal === m.id} onPress={() => setMeal(m.id)} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

function Macro({ label, value }: { label: string; value: number }) {
  return (
    <View className="items-center">
      <Text variant="h3">{value} g</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}
