import { useLocalSearchParams, useRouter } from "expo-router";
import { Heart, Pencil, Plus, Search, UtensilsCrossed } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { Button, Chip, EmptyState, Header, Icon, Input, Screen, SegmentedControl, Text } from "@/components/ui";
import { getFood, useFoods } from "@/lib/catalog";
import { defaultMealType, isMealType, mealLabel, MEAL_TYPES } from "@/features/food/meal-types";
import { haptics } from "@/lib/haptics";
import { useDailyLog } from "@/store/daily-log";
import { useMyFood } from "@/store/my-food";
import { usePrefs } from "@/store/prefs";
import type { FoodItem, MealType } from "@/types";

type Tab = "recent" | "mine" | "favorites" | "all";

export default function AddFood() {
  const FOODS = useFoods();
  const router = useRouter();
  const params = useLocalSearchParams<{ meal?: string }>();
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : defaultMealType());
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>(isMealType(params.meal) ? "mine" : "recent");

  const logs = useDailyLog((s) => s.logs);
  const mineIds = useMyFood((s) => s.foods);
  const isMine = (id: string) => mineIds.some((f) => f.id === id);
  const favorites = usePrefs((s) => s.favoriteFoods);
  const toggleFavorite = usePrefs((s) => s.toggleFavorite);

  const recent = useMemo(() => {
    const meals = Object.values(logs).flatMap((d) => d.meals).sort((a, b) => b.at.localeCompare(a.at));
    const ids: string[] = [];
    for (const m of meals) for (const it of m.items) if (!ids.includes(it.foodId)) ids.push(it.foodId);
    return ids.slice(0, 15).map(getFood).filter((f): f is FoodItem => !!f);
  }, [logs]);

  const q = query.trim().toLowerCase();
  const list: FoodItem[] = q
    ? FOODS.filter((f) => f.name.toLowerCase().includes(q))
    : tab === "recent"
      ? recent
      : tab === "mine"
        ? mineIds
        : tab === "favorites"
          ? favorites.map(getFood).filter((f): f is FoodItem => !!f)
          : FOODS;

  return (
    <Screen className="gap-4">
      <Header title={`Add to ${mealLabel(meal).toLowerCase()}`} hideBack right={<Button label="Close" variant="ghost" size="sm" onPress={() => router.back()} />} />
      <Input icon={Search} placeholder="Search foods" value={query} onChangeText={setQuery} returnKeyType="search" />
      <Button label="Create your own food" icon={Plus} variant="secondary" size="md" block onPress={() => router.push("/create-food")} />
      <View className="flex-row flex-wrap gap-2">
        {MEAL_TYPES.map((m) => (
          <Chip key={m.id} label={m.label} selected={meal === m.id} onPress={() => setMeal(m.id)} />
        ))}
      </View>
      {q ? null : (
        <SegmentedControl
          options={[
            { value: "recent", label: "Recent" },
            { value: "mine", label: "My foods" },
            { value: "favorites", label: "Favorites" },
            { value: "all", label: "All" },
          ]}
          value={tab}
          onChange={setTab}
        />
      )}

      {list.length === 0 ? (
        <EmptyState
          icon={q ? Search : tab === "favorites" ? Heart : UtensilsCrossed}
          title={q ? "No foods found" : tab === "favorites" ? "No favorites yet" : tab === "mine" ? "No foods of your own yet" : "Nothing here yet"}
          description={q ? "Tap \"Create your own food\" to add it." : tab === "favorites" ? "Tap the heart on a food to save it." : tab === "mine" ? "Foods you create show up here." : undefined}
          className="py-6"
        />
      ) : (
        <View className="gap-2">
          {list.map((f) => (
            <View key={f.id} className="flex-row items-center rounded-card border border-line bg-surface">
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/food/[id]", params: { id: f.id, meal } })}
                className="flex-1 gap-0.5 p-4 active:opacity-70"
              >
                <Text variant="label">
                  {f.name}
                  {isMine(f.id) ? "  · mine" : ""}
                </Text>
                <Text variant="bodySm" tone="muted">
                  {f.serving} · {f.calories} kcal
                </Text>
              </Pressable>
              {isMine(f.id) ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Edit food"
                  hitSlop={8}
                  onPress={() => router.push({ pathname: "/create-food", params: { id: f.id } })}
                  className="size-10 items-center justify-center"
                >
                  <Icon icon={Pencil} size={18} color="muted" />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={favorites.includes(f.id) ? "Remove from favorites" : "Add to favorites"}
                hitSlop={8}
                onPress={() => {
                  haptics.select();
                  toggleFavorite(f.id);
                }}
                className="size-12 items-center justify-center"
              >
                <Icon icon={Heart} size={20} color={favorites.includes(f.id) ? "pink" : "muted"} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}
