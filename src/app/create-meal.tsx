import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import { Camera, Check, Minus, Plus, Search, Trash2, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, Pressable, View } from "react-native";

import { Button, Card, Chip, EmptyState, Header, Icon, Input, Screen, Text, useToast } from "@/components/ui";
import { MEAL_TYPES, defaultMealType, isMealType } from "@/features/food/meal-types";
import { MealPhoto } from "@/features/food/meal-photo";
import { deleteRemoteMeal, removeMealPhoto } from "@/features/food/my-food-sync";
import { getFood, useFoods } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { totalsFor } from "@/lib/nutrition";
import { pickPhoto } from "@/lib/user-photos";
import type { PickedPhoto } from "@/store/avatar";
import { useMyFood } from "@/store/my-food";
import type { MealType } from "@/types";

type Item = { foodId: string; servings: number };

/** Build a meal by ticking foods from your list, so you can log it in one tap. */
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
  // undefined = the saved photo stays, null = removed, otherwise a newly picked photo.
  const [photo, setPhoto] = useState<PickedPhoto | null | undefined>(undefined);
  const hasPhoto = photo ? true : photo === null ? false : !!(existing?.photoUri || existing?.imagePath);

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => (q ? foods.filter((f) => f.name.toLowerCase().includes(q)) : foods), [foods, q]);
  // Foods this meal uses that were deleted since: still listed, so they can be removed.
  const missing = items.filter((i) => !foods.some((f) => f.id === i.foodId));
  const totals = totalsFor(items);
  const valid = name.trim().length > 0 && items.length > 0;

  const toggle = (foodId: string) => {
    haptics.select();
    setItems((cur) => (cur.some((i) => i.foodId === foodId) ? cur.filter((i) => i.foodId !== foodId) : [...cur, { foodId, servings: 1 }]));
  };
  const step = (foodId: string, d: number) =>
    setItems((cur) => cur.flatMap((i) => (i.foodId !== foodId ? [i] : i.servings + d <= 0 ? [] : [{ ...i, servings: i.servings + d }])));

  const pick = async () => {
    haptics.tap();
    const res = await pickPhoto({ aspect: [16, 9], folder: "meal" }).catch(() => ({ error: "Couldn't open your photos. Please try again." }));
    if (!res) return;
    if ("error" in res) toast.show({ message: res.error });
    else setPhoto(res);
  };

  const save = () => {
    const changed =
      photo === undefined
        ? {}
        : { photoUri: photo?.uri, photoMime: photo?.mime, imagePath: undefined };
    if (photo !== undefined && existing?.imagePath) void removeMealPhoto(existing.imagePath);
    const meal = { name: name.trim(), type, items, ...changed };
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
          void deleteRemoteMeal(existing.id, existing.imagePath);
          toast.show({ message: `${existing.name} deleted` });
          router.back();
        },
      },
    ]);

  const row = (foodId: string) => {
    const food = getFood(foodId);
    const item = items.find((i) => i.foodId === foodId);
    return (
      <View key={foodId} className={cn("flex-row items-center gap-3 rounded-card border bg-surface p-3", item ? "border-forest" : "border-line")}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!item }}
          accessibilityLabel={food?.name ?? "Unknown food"}
          onPress={() => toggle(foodId)}
          className="flex-1 flex-row items-center gap-3 active:opacity-70"
        >
          <View className={cn("size-7 items-center justify-center rounded-full border", item ? "border-pink bg-pink" : "border-line bg-background")}>
            {item ? <Icon icon={Check} size={16} color="forest" /> : null}
          </View>
          <View className="flex-1">
            <Text variant="label" numberOfLines={1}>
              {food?.name ?? "Food no longer available"}
            </Text>
            {food ? (
              <Text variant="caption" tone="muted" className="normal-case tracking-normal">
                {Math.round(food.calories * (item?.servings ?? 1))} kcal · {food.serving}
              </Text>
            ) : null}
          </View>
        </Pressable>
        {item ? (
          <View className="flex-row items-center gap-2">
            <Pressable accessibilityLabel="Less" onPress={() => step(foodId, -0.5)} className="size-9 items-center justify-center rounded-full border border-line">
              <Icon icon={item.servings <= 0.5 ? X : Minus} size={16} />
            </Pressable>
            <Text variant="label" className="w-8 text-center">
              {item.servings}
            </Text>
            <Pressable accessibilityLabel="More" onPress={() => step(foodId, 0.5)} className="size-9 items-center justify-center rounded-full border border-line">
              <Icon icon={Plus} size={16} />
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <Screen className="gap-5" footer={<Button label={existing ? "Save changes" : "Save meal"} block disabled={!valid} onPress={save} />}>
      <Header title={existing ? "Edit meal" : "New meal"} />
      <View className="gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hasPhoto ? "Change photo" : "Add a photo"}
          onPress={() => void pick()}
          className="h-[168px] w-full items-center justify-center overflow-hidden rounded-[24px] border border-dashed border-line bg-surface active:opacity-80"
        >
          {photo ? (
            <Image source={{ uri: photo.uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
          ) : photo === undefined && hasPhoto ? (
            <MealPhoto photoUri={existing?.photoUri} imagePath={existing?.imagePath} className="h-full w-full" />
          ) : (
            <View className="items-center gap-2">
              <Icon icon={Camera} size={28} color="muted" />
              <Text tone="muted">Add a photo (optional)</Text>
            </View>
          )}
        </Pressable>
        {hasPhoto ? (
          <View className="flex-row justify-center gap-6">
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void pick()}>
              <Text variant="label" tone="accent">
                Change photo
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setPhoto(null)}>
              <Text variant="label" tone="accent">
                Remove photo
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
      <Input label="Meal name" placeholder="e.g. My post-gym lunch" value={name} maxLength={120} onChangeText={setName} />
      <View className="gap-2">
        <Text variant="label">Which meal is it?</Text>
        <View className="flex-row flex-wrap gap-2">
          {MEAL_TYPES.map((m) => (
            <Chip key={m.id} label={m.label} selected={type === m.id} onPress={() => setType(m.id)} />
          ))}
        </View>
        <Text variant="bodySm" tone="muted">
          You will find it under this meal in My meals.
        </Text>
      </View>

      <View className="gap-3">
        <View className="flex-row items-baseline justify-between">
          <Text variant="h3">Choose your foods</Text>
          <Text variant="bodySm" tone="muted">
            {items.length} selected
          </Text>
        </View>
        {foods.length > 0 ? <Input icon={Search} placeholder="Search your foods" value={query} onChangeText={setQuery} returnKeyType="search" /> : null}
        {foods.length === 0 && missing.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No foods yet"
            description="Create the foods you eat first, then tick them here to build a meal."
            actionLabel="Create your own food"
            onAction={() => router.push("/create-food")}
            className="py-4"
          />
        ) : (
          <View className="gap-2">
            {shown.map((f) => row(f.id))}
            {missing.map((i) => row(i.foodId))}
            {q && shown.length === 0 ? <Text tone="muted">No foods match your search.</Text> : null}
          </View>
        )}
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
