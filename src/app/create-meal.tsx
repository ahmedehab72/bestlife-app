import { useLocalSearchParams, useRouter } from "expo-router";
import { Minus, Plus, Search, Trash2, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, Pressable, View } from "react-native";

import { Button, Card, Chip, Header, Icon, Input, Screen, Text, useToast } from "@/components/ui";
import { MEAL_TYPES, defaultMealType, isMealType } from "@/features/food/meal-types";
import { deleteRemoteMeal } from "@/features/food/my-food-sync";
import { getFood, useFoods } from "@/lib/catalog";
import { haptics } from "@/lib/haptics";
import { totalsFor } from "@/lib/nutrition";
import { useMyFood } from "@/store/my-food";
import type { MealType } from "@/types";

type Item = { foodId: string; servings: number };

/** Build your own meal from foods (shared or your own) so you can log it in one tap. */
export default function CreateMeal() {
  const { id, type: typeParam } = useLocalSearchParams<{ id?: string; type?: string }>();
  const router = useRouter();
  const toast = useToast();
  const foods = useFoods();
  const existing = useMyFood((s) => s.meals.find((m) => m.id === id));

  const [name, setName] = useState(existing?.name ?? "");
  const [type, setType] = useState<MealType>(existing?.type ?? (isMealType(typeParam) ? typeParam : defaultMealType()));
  const [items, setItems] = useState<Item[]>(existing?.items ?? []);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const results = useMemo(() => (q ? foods.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 8) : []), [foods, q]);
  const totals = totalsFor(items);
  const valid = name.trim().length > 0 && items.length > 0;

  const add = (foodId: string) => {
    haptics.select();
    setItems((cur) => (cur.some((i) => i.foodId === foodId) ? cur.map((i) => (i.foodId === foodId ? { ...i, servings: i.servings + 1 } : i)) : [...cur, { foodId, servings: 1 }]));
    setQuery("");
  };
  const step = (foodId: string, d: number) =>
    setItems((cur) => cur.flatMap((i) => (i.foodId !== foodId ? [i] : i.servings + d <= 0 ? [] : [{ ...i, servings: i.servings + d }])));

  const save = () => {
    const meal = { name: name.trim(), type, items };
    if (existing) useMyFood.getState().updateMeal(existing.id, meal);
    else useMyFood.getState().addMeal(meal);
    haptics.success();
    toast.show({ message: existing ? "Meal updated" : "Meal saved to My meals" });
    router.back();
  };

  const remove = () =>
    Alert.alert("Delete this meal?", "Your past logs are not affected.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          if (!existing) return;
          useMyFood.getState().removeMeal(existing.id);
          void deleteRemoteMeal(existing.id);
          router.back();
        },
      },
    ]);

  return (
    <Screen className="gap-5" footer={<Button label={existing ? "Save changes" : "Save meal"} block disabled={!valid} onPress={save} />}>
      <Header title={existing ? "Edit meal" : "New meal"} />
      <Input label="Meal name" placeholder="e.g. My post-gym lunch" value={name} maxLength={120} onChangeText={setName} />
      <View className="gap-2">
        <Text variant="label">Which meal is it?</Text>
        <View className="flex-row flex-wrap gap-2">
          {MEAL_TYPES.map((m) => (
            <Chip key={m.id} label={m.label} selected={type === m.id} onPress={() => setType(m.id)} />
          ))}
        </View>
        <Text variant="bodySm" tone="muted">
          You will find it under this meal in Meals.
        </Text>
      </View>

      <View className="gap-3">
        <Text variant="h3">Foods</Text>
        {items.length === 0 ? <Text tone="muted">Search below and tap a food to add it.</Text> : null}
        {items.map((it) => {
          const f = getFood(it.foodId);
          return (
            <View key={it.foodId} className="flex-row items-center gap-2 rounded-card border border-line bg-surface p-3">
              <View className="flex-1">
                <Text variant="label" numberOfLines={1}>
                  {f?.name ?? "Unknown food"}
                </Text>
                <Text variant="caption" tone="muted" className="normal-case tracking-normal">
                  {f ? `${Math.round(f.calories * it.servings)} kcal · ${f.serving}` : ""}
                </Text>
              </View>
              <Pressable accessibilityLabel="Less" onPress={() => step(it.foodId, -0.5)} className="size-9 items-center justify-center rounded-full border border-line">
                <Icon icon={it.servings <= 0.5 ? X : Minus} size={16} />
              </Pressable>
              <Text variant="label" className="w-8 text-center">
                {it.servings}
              </Text>
              <Pressable accessibilityLabel="More" onPress={() => step(it.foodId, 0.5)} className="size-9 items-center justify-center rounded-full border border-line">
                <Icon icon={Plus} size={16} />
              </Pressable>
            </View>
          );
        })}
        <Input icon={Search} placeholder="Search foods to add" value={query} onChangeText={setQuery} returnKeyType="search" />
        {results.map((f) => (
          <Pressable key={f.id} accessibilityRole="button" onPress={() => add(f.id)} className="flex-row items-center justify-between rounded-control border border-line bg-surface px-4 py-3 active:opacity-70">
            <Text variant="label" className="flex-1" numberOfLines={1}>
              {f.name}
            </Text>
            <Text variant="bodySm" tone="muted">
              {f.calories} kcal
            </Text>
          </Pressable>
        ))}
        {q && results.length === 0 ? (
          <Button label="Create this food" variant="secondary" size="md" onPress={() => router.push("/create-food")} />
        ) : null}
      </View>

      {items.length > 0 ? (
        <Card tone="dark" className="gap-1">
          <Text variant="caption" className="text-surface/70">
            Total
          </Text>
          <Text variant="h2" tone="inverse">
            {totals.calories} kcal
          </Text>
          <Text variant="bodySm" className="text-surface/70">
            {totals.macros.protein}g protein · {totals.macros.carbs}g carbs · {totals.macros.fat}g fat
          </Text>
        </Card>
      ) : null}

      {existing ? <Button label="Delete meal" icon={Trash2} variant="secondary" block onPress={remove} /> : null}
    </Screen>
  );
}
