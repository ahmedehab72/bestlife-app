import Constants from "expo-constants";
import { Languages } from "lucide-react-native";
import { View } from "react-native";

import { ListRow, Screen, SegmentedControl, Header, Text, useToast } from "@/components/ui";
import { useSettings } from "@/store/settings";

/** Units and language. Account actions (password, log out, delete) live on the Profile tab. */
export default function SettingsScreen() {
  const toast = useToast();
  const weightUnit = useSettings((s) => s.weightUnit);
  const volumeUnit = useSettings((s) => s.volumeUnit);
  const setWeightUnit = useSettings((s) => s.setWeightUnit);
  const setVolumeUnit = useSettings((s) => s.setVolumeUnit);

  return (
    <Screen className="gap-6">
      <Header title="Settings" />

      <View className="gap-3">
        <Text variant="h3">Units</Text>
        <View className="gap-2">
          <Text variant="label" tone="muted">
            Weight
          </Text>
          <SegmentedControl options={[{ value: "kg", label: "kg" }, { value: "lb", label: "lb" }]} value={weightUnit} onChange={setWeightUnit} />
        </View>
        <View className="gap-2">
          <Text variant="label" tone="muted">
            Volume
          </Text>
          <SegmentedControl options={[{ value: "ml", label: "ml" }, { value: "oz", label: "fl oz" }]} value={volumeUnit} onChange={setVolumeUnit} />
        </View>
      </View>

      <ListRow icon={Languages} iconTone="sage" title="Language" value="English" onPress={() => toast.show({ message: "More languages are coming soon" })} />

      <Text variant="bodySm" tone="muted" className="text-center">
        BestLife {Constants.expoConfig?.version ?? ""}
      </Text>
    </Screen>
  );
}
