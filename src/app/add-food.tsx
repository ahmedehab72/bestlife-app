import { useLocalSearchParams, useRouter } from "expo-router";
import { Heart, Pencil, Plus, Search, UtensilsCrossed } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { Button, EmptyState, Header, Icon, Input, Screen, SegmentedControl, Text, useToast } from "@/components/ui";
import { getFood, useFoods } from "@/lib/catalog";
import { defaultMealType, isMealType, mealLabel } from "@/features/food/meal-types";
import { haptics } from "@/lib/haptics";
import { useMyFood } from "@/store/my-food";
import { usePrefs } from "@/store/prefs";
import type { FoodItem, MealType } from "@/types";

type Tab = "mine" | "favorites" | "all";

export default function AddFood() {
  const FOODS = useFoods();
  const router = useRouter();
  const toast = useToast();
  const params = useLocalSearchParams<{ meal?: string }>();
  // Foods have no category: the meal only says where the chosen food is logged (from the screen that opened this one, else by time of day).
  const meal: MealType = isMealType(params.meal) ? params.meal : defaultMealType();
  const [query, setQuery] = useState("");
  const mineIds = useMyFood((s) => s.foods);
  const [tab, setTab] = useState<Tab>("mine");
  const isMine = (id: string) => mineIds.some((f) => f.id === id);
  const favorites = usePrefs((s) => s.favoriteFoods);
  const toggleFavorite = usePrefs((s) => s.toggleFavorite);

  const q = query.trim().toLowerCase();
  const list: FoodItem[] = q
    ? FOODS.filter((f) => f.name.toLowerCase().includes(q))
    : tab === "mine"
      ? mineIds
      : tab === "favorites"
        ? favorites.map(getFood).filter((f): f is FoodItem => !!f)
        : FOODS;

  return (
    <Screen
      className="gap-4"
      footer={<Button label="Create your own food" icon={Plus} block onPress={() => router.push("/create-food")} />}
    >
      <Header title={`Add to ${mealLabel(meal).toLowerCase()}`} hideBack right={<Button label="Close" variant="ghost" size="sm" onPress={() => router.back()} />} />
      <Input icon={Search} placeholder="Search foods" value={query} onChangeText={setQuery} returnKeyType="search" />
      {q ? null : (
        <SegmentedControl
          options={[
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
          title={q ? "No foods found" : tab === "favorites" ? "No favorites yet" : "No foods of your own yet"}
          description={q ? "Tap \"Create your own food\" to add it." : tab === "favorites" ? "Tap the heart on a food to save it." : tab === "mine" ? "Foods you create show up here." : "Tap \"Create your own food\" to add one."}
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
                  toast.show({ message: favorites.includes(f.id) ? `${f.name} removed from favorites` : `${f.name} added to favorites` });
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
