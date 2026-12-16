import { useRouter } from "expo-router";
import { CalendarDays, Pencil, Plus, UtensilsCrossed } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Photo } from "@/components/photo";
import { Button, Card, Chip, EmptyState, Icon, Text, useToast } from "@/components/ui";
import { useMyFood } from "@/store/my-food";
import type { MealPlan } from "@/data/meal-plans";
import type { MealType } from "@/types";
import { NutritionProgress } from "@/features/food/food-home";
import { mealLabel, MEAL_TYPES } from "@/features/food/meal-types";
import { getFood, useMealPlans } from "@/lib/catalog";
import { haptics } from "@/lib/haptics";
import { totalsFor } from "@/lib/nutrition";
import { useDailyLog } from "@/store/daily-log";
import { useUser } from "@/store/user";

/** Daily meal schedule followed by suggestions and saved meals. */
export default function MealPlans() {
  const toast = useToast();
  const mealPlans = useMealPlans();
  const goal = useUser((s) => s.user?.goal ?? "maintain");
  const router = useRouter();
  const myMeals = useMyFood((s) => s.meals);
  const scroll = useRef<ScrollViewInstance>(null);

  const [filter, setFilter] = useState<MealType | "all">("all");
  const fits = (m: { type: MealType }) => filter === "all" || m.type === filter;
  const plans = mealPlans.filter((p) => p.goals.includes(goal) && fits(p));
  const shownMeals = myMeals.filter(fits);

  const add = (plan: Pick<MealPlan, "name" | "type" | "items">) => {
    const { addFoodToMeal } = useDailyLog.getState();
    for (const it of plan.items) addFoodToMeal(plan.type, it.foodId, it.servings);
    haptics.success();
    toast.show({ message: `${plan.name} added to ${mealLabel(plan.type).toLowerCase()}` });
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView ref={scroll} contentContainerClassName="gap-5 px-5 pb-36 pt-2" showsVerticalScrollIndicator={false}>
        <Button label="My Planner" icon={CalendarDays} variant="secondary" size="md" onPress={() => router.push("/planner")} />
        <NutritionProgress />

        <View className="gap-3">
          <Text variant="h2">Browse meals</Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip label="All" selected={filter === "all"} onPress={() => setFilter("all")} />
            {MEAL_TYPES.map((m) => (
              <Chip key={m.id} label={m.label} selected={filter === m.id} onPress={() => setFilter(m.id)} />
            ))}
          </View>
          <Button
            label="Create a meal"
            icon={Plus}
            block
            onPress={() => router.push(filter === "all" ? "/create-meal" : { pathname: "/create-meal", params: { type: filter } })}
          />
        </View>

        {plans.length > 0 ? (
          <View className="gap-3">
            <Text variant="h2">Suggested for your goal</Text>
            {plans.map((plan) => (
              <Card key={plan.id} className="gap-3">
                {plan.image ? <Photo name={plan.image} className="h-[144px] w-full rounded-control bg-line" /> : null}
                <View className="gap-1">
                  <Text variant="h3">{plan.name}</Text>
                  <Text variant="bodySm" tone="muted">
                    {mealLabel(plan.type)} · {totalsFor(plan.items).calories} kcal
                  </Text>
                  <Text variant="bodySm" tone="muted">
                    {plan.items.map((item) => getFood(item.foodId)?.name).filter(Boolean).join(" · ")}
                  </Text>
                </View>
                <Button label={`Add to ${mealLabel(plan.type).toLowerCase()}`} icon={Plus} variant="soft" block onPress={() => add(plan)} />
              </Card>
            ))}
          </View>
        ) : null}

        <View className="gap-3">
          <Text variant="h2">My meals</Text>
          {shownMeals.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title={filter === "all" ? "No saved meals yet" : `No ${mealLabel(filter).toLowerCase()} meals yet`}
              description={filter === "all" ? "Save meals you eat regularly to add them again." : "Create a meal and pick this meal type to find it here."}
            />
          ) : (
            shownMeals.map((meal) => (
              <Card key={meal.id} className="gap-3">
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1 gap-1">
                    <Text variant="h3">{meal.name}</Text>
                    <Text variant="bodySm" tone="muted">
                      {mealLabel(meal.type)} · {totalsFor(meal.items).calories} kcal
                    </Text>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${meal.name}`} hitSlop={8} onPress={() => router.push({ pathname: "/create-meal", params: { id: meal.id } })}>
                    <Icon icon={Pencil} size={18} color="muted" />
                  </Pressable>
                </View>
                <Button label={`Add to ${mealLabel(meal.type).toLowerCase()}`} icon={Plus} variant="soft" block onPress={() => add(meal)} />
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
