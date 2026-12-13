import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button, Screen, Text } from "@/components/ui";
import { DRINK_PRESETS_ML, DRINK_TYPES } from "@/data/drinks";
import { useDailyLog } from "@/store/daily-log";

/** Placeholder modal — the real UI is built in docs/plan/07. */
export default function AddDrink() {
  const router = useRouter();
  const addDrink = useDailyLog((s) => s.addDrink);

  return (
    <Screen className="gap-4 pt-6">
      <Text variant="h1">Add drink</Text>
      <View className="gap-2">
        {DRINK_TYPES.slice(0, 3).map((t) => (
          <Button
            key={t.id}
            label={`${t.name} ${DRINK_PRESETS_ML[1]} ml`}
            variant="soft"
            block
            onPress={() => {
              addDrink(t.id, DRINK_PRESETS_ML[1]);
              router.back();
            }}
          />
        ))}
      </View>
      <Button label="Close" variant="ghost" block onPress={() => router.back()} />
    </Screen>
  );
}
