import { useRouter } from "expo-router";
import { Droplet, Dumbbell, Utensils } from "lucide-react-native";
import { View } from "react-native";

import { Button, QuickAddTile, Text, useToast } from "@/components/ui";
import { haptics } from "@/lib/haptics";
import { toDateKey } from "@/lib/date";
import { useDailyLog } from "@/store/daily-log";
import { useUnits } from "@/store/settings";

const WATER_AMOUNTS = [150, 250, 500];

/** One-tap water logging (with Undo) plus shortcuts to log food or start a workout. */
export function QuickAdd() {
  const router = useRouter();
  const toast = useToast();
  const { vol } = useUnits();

  const addWater = (ml: number) => {
    const { addDrink, removeDrink } = useDailyLog.getState();
    addDrink("water", ml);
    haptics.success();
    toast.show({
      message: `Added ${vol(ml)} of water`,
      actionLabel: "Undo",
      onAction: () => {
        const drinks = useDailyLog.getState().logs[toDateKey()]?.drinks ?? [];
        const last = drinks[drinks.length - 1];
        if (last) removeDrink(last.id);
      },
    });
  };

  return (
    <View className="gap-3">
      <Text variant="h3">Quick add</Text>
      <View className="flex-row gap-3">
        {WATER_AMOUNTS.map((ml) => (
          <QuickAddTile key={ml} icon={Droplet} label={vol(ml)} caption="Water" onPress={() => addWater(ml)} />
        ))}
      </View>
      <View className="flex-row gap-3">
        <Button
          label="Food"
          icon={Utensils}
          variant="secondary"
          size="md"
          className="flex-1"
          onPress={() => router.push("/add-food")}
        />
        <Button
          label="Workout"
          icon={Dumbbell}
          variant="secondary"
          size="md"
          className="flex-1"
          onPress={() => router.push("/exercise")}
        />
      </View>
    </View>
  );
}
