import { useLocalSearchParams, useRouter } from "expo-router";
import { Apple, CalendarDays, Check, Pencil, Plus, UtensilsCrossed } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Card, Chip, EmptyState, Icon, Text, useToast } from "@/components/ui";
import { MealPhoto } from "@/features/food/meal-photo";
import { ScheduleMealSheet } from "@/features/food/schedule-meal";
import { useMyFood, type MyMeal } from "@/store/my-food";
import type { MealType } from "@/types";
import { NutritionProgress } from "@/features/food/food-home";
import { isMealType, mealLabel, MEAL_TYPES } from "@/features/food/meal-types";
import { toDateKey } from "@/lib/date";
import { haptics } from "@/lib/haptics";
import { totalsFor } from "@/lib/nutrition";
import { useDailyLog } from "@/store/daily-log";

/** Nutrition progress, then your saved meals by meal type. */
export default function MealPlans() {
  const toast = useToast();
  const router = useRouter();
  const myMeals = useMyFood((s) => s.meals);
  const scroll = useRef<ScrollViewInstance>(null);
  const eatenOn = useMyFood((s) => s.eatenOn);
  const today = toDateKey();
  const [scheduling, setScheduling] = useState<MyMeal | null>(null);

  // A meal reminder opens this page with ?type=lunch, so that meal type is already selected.
  const { type } = useLocalSearchParams<{ type?: string }>();
  const [filter, setFilter] = useState<MealType | "all">(isMealType(type) ? type : "all");
  // The tab stays mounted, so a later reminder tap changes the param without remounting.
  const [seenType, setSeenType] = useState(type);
  if (type !== seenType) {
    setSeenType(type);
    if (isMealType(type)) setFilter(type);
  }
  const fits = (m: { type: MealType }) => filter === "all" || m.type === filter;
  const shownMeals = myMeals.filter(fits);

  const add = (plan: { id?: string; name: string; type: MealType; items: { foodId: string; servings: number }[] }) => {
    const { addFoodToMeal } = useDailyLog.getState();
    for (const it of plan.items) addFoodToMeal(plan.type, it.foodId, it.servings);
    haptics.success();
    if (plan.id) useMyFood.getState().markEaten(plan.id);
    toast.show({ message: `${plan.name} logged as eaten: ${totalsFor(plan.items).calories} kcal added to today's ${mealLabel(plan.type).toLowerCase()}` });
  };

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView ref={scroll} contentContainerClassName="gap-5 px-5 pb-36 pt-2" showsVerticalScrollIndicator={false}>
        <NutritionProgress />

        <View className="gap-3">
          <Text variant="h2">Browse meals</Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip label="All" selected={filter === "all"} onPress={() => setFilter("all")} />
            {MEAL_TYPES.map((m) => (
              <Chip key={m.id} label={m.label} selected={filter === m.id} onPress={() => setFilter(m.id)} />
            ))}
          </View>
          <View className="flex-row gap-3">
            <Button
              label="Create a meal"
              icon={Plus}
              className="flex-1"
              onPress={() => router.push(filter === "all" ? "/create-meal" : { pathname: "/create-meal", params: { type: filter } })}
            />
            <Button label="Add food" icon={Apple} variant="secondary" className="flex-1" onPress={() => router.push("/create-food")} />
          </View>
        </View>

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
                <MealPhoto photoUri={meal.photoUri} imagePath={meal.imagePath} className="h-[140px] w-full rounded-control" />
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
                <View className="flex-row gap-3">
                  <Button label="Add to planner" icon={CalendarDays} variant="soft" size="md" className="flex-1" onPress={() => setScheduling(meal)} />
                  {eatenOn[meal.id] === today ? (
                    <Button label="Eaten" icon={Check} variant="soft" size="md" className="flex-1" disabled />
                  ) : (
                    <Button label="I ate this" icon={Check} variant="secondary" size="md" className="flex-1" onPress={() => add(meal)} />
                  )}
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
      {scheduling ? <ScheduleMealSheet meal={scheduling} onClose={() => setScheduling(null)} /> : null}
    </SafeAreaView>
  );
}
