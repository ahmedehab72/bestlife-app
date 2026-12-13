import { useRouter } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { Button, Card, Chip, Header, Screen, SegmentedControl, Text, useToast } from "@/components/ui";
import { getFood } from "@/data/foods";
import { MEAL_PLANS, type MealPlan } from "@/data/meal-plans";
import { mealLabel } from "@/features/food/meal-types";
import { useNutritionSection } from "@/features/food/nutrition-section";
import { totalsFor } from "@/lib/nutrition";
import { useDailyLog } from "@/store/daily-log";
import { useUser } from "@/store/user";

export default function MealPlans() {
  const router = useRouter();
  const toast = useToast();
  const goal = useUser((s) => s.user?.goal ?? "maintain");
  const [filter, setFilter] = useState<"mine" | "all">("mine");

  const plans = filter === "mine" ? MEAL_PLANS.filter((p) => p.goals.includes(goal)) : MEAL_PLANS;

  const add = (plan: MealPlan) => {
    const { addFoodToMeal } = useDailyLog.getState();
    for (const it of plan.items) addFoodToMeal(plan.type, it.foodId, it.servings);
    useNutritionSection.getState().setSection("food");
    toast.show({ message: `${plan.name} added to ${mealLabel(plan.type).toLowerCase()}` });
    router.dismissTo("/nutrition");
  };

  return (
    <Screen className="gap-5">
      <Header title="Meal plans" />
      <SegmentedControl
        options={[
          { value: "mine", label: "For my goal" },
          { value: "all", label: "All" },
        ]}
        value={filter}
        onChange={setFilter}
      />
      <View className="gap-3">
        {plans.map((p) => {
          const t = totalsFor(p.items);
          return (
            <Card key={p.id} className="gap-3">
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1 gap-1">
                  <Text variant="h3">{p.name}</Text>
                  <Text variant="bodySm" tone="muted">
                    {p.items.map((i) => getFood(i.foodId)?.name).join(" · ")}
                  </Text>
                </View>
                <Chip label={mealLabel(p.type)} selected />
              </View>
              <Text variant="label" tone="muted">
                {t.calories} kcal · {t.macros.protein}P · {t.macros.carbs}C · {t.macros.fat}F
              </Text>
              <Button label="Add to today" icon={Plus} variant="soft" size="md" block onPress={() => add(p)} />
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
