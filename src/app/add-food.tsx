import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button, Screen, Text } from "@/components/ui";
import { FOODS } from "@/data/foods";
import { buildMeal } from "@/lib/nutrition";
import { useDailyLog } from "@/store/daily-log";

/** Placeholder modal — the real UI is built in docs/plan/08. */
export default function AddFood() {
  const router = useRouter();
  const addMeal = useDailyLog((s) => s.addMeal);

  return (
    <Screen className="gap-4 pt-6">
      <Text variant="h1">Add food</Text>
      <View className="gap-2">
        {FOODS.slice(0, 3).map((f) => (
          <Button
            key={f.id}
            label={`${f.name} · ${f.calories} kcal`}
            variant="soft"
            block
            onPress={() => {
              addMeal(buildMeal("snack", [{ foodId: f.id, servings: 1 }]));
              router.back();
            }}
          />
        ))}
      </View>
      <Button label="Close" variant="ghost" block onPress={() => router.back()} />
    </Screen>
  );
}
