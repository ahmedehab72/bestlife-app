import { useLocalSearchParams, useRouter } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Alert, View } from "react-native";

import { Button, Header, Input, Screen, Text, useToast } from "@/components/ui";
import { deleteRemoteFood } from "@/features/food/my-food-sync";
import { haptics } from "@/lib/haptics";
import { useMyFood } from "@/store/my-food";

const num = (t: string) => t.replace(/[^0-9.]/g, "").slice(0, 6);

/** Create (or edit) one of your own foods. Only you see it. */
export default function CreateFood() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const toast = useToast();
  const existing = useMyFood((s) => s.foods.find((f) => f.id === id));

  const [name, setName] = useState(existing?.name ?? "");
  const [serving, setServing] = useState(existing?.serving ?? "1 serving");
  const [calories, setCalories] = useState(existing ? String(existing.calories) : "");
  const [protein, setProtein] = useState(existing ? String(existing.protein) : "");
  const [carbs, setCarbs] = useState(existing ? String(existing.carbs) : "");
  const [fat, setFat] = useState(existing ? String(existing.fat) : "");

  const kcal = parseFloat(calories);
  const valid = name.trim().length > 0 && serving.trim().length > 0 && Number.isFinite(kcal) && kcal >= 0 && kcal <= 5000;

  const save = () => {
    const food = {
      name: name.trim(),
      serving: serving.trim(),
      calories: Math.round(kcal * 10) / 10,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fat: parseFloat(fat) || 0,
    };
    if (existing) useMyFood.getState().updateFood(existing.id, food);
    else useMyFood.getState().addFood(food);
    haptics.success();
    toast.show({ message: existing ? "Food updated" : "Food saved to your foods" });
    router.back();
  };

  const remove = () =>
    Alert.alert("Delete this food?", "Meals you already logged keep their totals.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          if (!existing) return;
          useMyFood.getState().removeFood(existing.id);
          void deleteRemoteFood(existing.id);
          router.back();
        },
      },
    ]);

  return (
    <Screen className="gap-4" footer={<Button label={existing ? "Save changes" : "Save food"} block disabled={!valid} onPress={save} />}>
      <Header title={existing ? "Edit food" : "New food"} />
      <Text tone="muted">Add anything you eat that isn&apos;t in the list. Only you can see it.</Text>
      <Input label="Name" placeholder="e.g. Koshary" value={name} maxLength={120} onChangeText={setName} />
      <Input label="One serving is" placeholder="e.g. 1 plate, 100 g" value={serving} maxLength={60} onChangeText={setServing} />
      <Input label="Calories (kcal)" placeholder="0" keyboardType="decimal-pad" value={calories} onChangeText={(t) => setCalories(num(t))} />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input label="Protein (g)" placeholder="0" keyboardType="decimal-pad" value={protein} onChangeText={(t) => setProtein(num(t))} />
        </View>
        <View className="flex-1">
          <Input label="Carbs (g)" placeholder="0" keyboardType="decimal-pad" value={carbs} onChangeText={(t) => setCarbs(num(t))} />
        </View>
        <View className="flex-1">
          <Input label="Fat (g)" placeholder="0" keyboardType="decimal-pad" value={fat} onChangeText={(t) => setFat(num(t))} />
        </View>
      </View>
      {existing ? <Button label="Delete food" icon={Trash2} variant="secondary" block onPress={remove} /> : null}
    </Screen>
  );
}
