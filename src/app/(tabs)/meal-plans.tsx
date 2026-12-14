import { useRouter } from "expo-router";
import { Pencil, Plus, UtensilsCrossed } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Photo } from "@/components/photo";
import { Button, Card, Chip, EmptyState, Icon, SegmentedControl, Text, useToast } from "@/components/ui";
import { useMyFood } from "@/store/my-food";
import type { MealPlan } from "@/data/meal-plans";
import { FoodHome } from "@/features/food/food-home";
import { mealLabel } from "@/features/food/meal-types";
import { getFood, useMealPlans } from "@/lib/catalog";
import { haptics } from "@/lib/haptics";
import { totalsFor } from "@/lib/nutrition";
import { useDailyLog } from "@/store/daily-log";
import { useUser } from "@/store/user";

/** Meal Plans tab: suggested plans (with photos) and today's food diary. */
export default function MealPlans() {
  const toast = useToast();
  const mealPlans = useMealPlans();
  const goal = useUser((s) => s.user?.goal ?? "maintain");
  const router = useRouter();
  const myMeals = useMyFood((s) => s.meals);
  const [section, setSection] = useState<"plans" | "mine" | "today">("plans");

  const plans = mealPlans.filter((p) => p.goals.includes(goal));
  const featured = mealPlans.filter((p) => p.image);
  const others = plans.filter((p) => !p.image);

  const add = (plan: MealPlan) => {
    const { addFoodToMeal } = useDailyLog.getState();
    for (const it of plan.items) addFoodToMeal(plan.type, it.foodId, it.servings);
    haptics.success();
    toast.show({ message: `${plan.name} added to ${mealLabel(plan.type).toLowerCase()}` });
    setSection("today");
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView contentContainerClassName="gap-5 px-5 pb-36 pt-2" showsVerticalScrollIndicator={false}>
        <Text variant="h1">Meal Plans</Text>
        <SegmentedControl
          options={[
            { value: "plans", label: "Plans" },
            { value: "mine", label: "My meals" },
            { value: "today", label: "Today" },
          ]}
          value={section}
          onChange={setSection}
        />

        {section === "today" ? (
          <FoodHome />
        ) : section === "mine" ? (
          <View className="gap-4">
            <Button label="Create a meal" icon={Plus} block onPress={() => router.push("/create-meal")} />
            {myMeals.length === 0 ? (
              <EmptyState icon={UtensilsCrossed} title="No meals of your own yet" description="Build a meal from your foods and log it in one tap." />
            ) : (
              myMeals.map((m) => {
                const t = totalsFor(m.items);
                return (
                  <Card key={m.id} className="gap-3">
                    <View className="flex-row items-start justify-between gap-3">
                      <View className="flex-1 gap-1">
                        <Text variant="h3">{m.name}</Text>
                        <Text variant="bodySm" tone="muted">
                          {m.items.map((i) => getFood(i.foodId)?.name).filter(Boolean).join(" · ")}
                        </Text>
                      </View>
                      <Pressable accessibilityRole="button" accessibilityLabel="Edit meal" hitSlop={8} onPress={() => router.push({ pathname: "/create-meal", params: { id: m.id } })}>
                        <Icon icon={Pencil} size={18} color="muted" />
                      </Pressable>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <Chip label={mealLabel(m.type)} selected />
                      <Text variant="label" tone="muted">
                        {t.calories} kcal · {t.macros.protein}P · {t.macros.carbs}C · {t.macros.fat}F
                      </Text>
                    </View>
                    <Button label="Add to today" icon={Plus} variant="soft" size="md" block onPress={() => add({ ...m, goals: [] })} />
                  </Card>
                );
              })
            )}
          </View>
        ) : (
          <>
            <View className="gap-4">
              {featured.map((p) => (
                <View key={p.id} className="gap-3">
                  <Photo name={p.image ?? ""} className="h-[170px] w-full rounded-card bg-line" />
                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-1 gap-0.5">
                      <Text variant="h3" numberOfLines={2}>
                        {p.name}
                      </Text>
                      <Text variant="caption" tone="muted">
                        {totalsFor(p.items).calories} Kcal
                      </Text>
                    </View>
                    <Button label="Add" icon={Plus} size="sm" onPress={() => add(p)} />
                  </View>
                </View>
              ))}
            </View>

            <Text variant="h3">For your goal</Text>
            <View className="gap-3">
              {others.map((p) => {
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
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
