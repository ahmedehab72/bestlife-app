import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { BellRing, KeyRound, Languages, LogOut } from "lucide-react-native";
import { View } from "react-native";

import { Button, ListRow, Screen, SegmentedControl, Header, Text, useToast } from "@/components/ui";
import { useSession } from "@/store/session";
import { useSettings } from "@/store/settings";

export default function SettingsScreen() {
  const router = useRouter();
  const toast = useToast();
  const weightUnit = useSettings((s) => s.weightUnit);
  const volumeUnit = useSettings((s) => s.volumeUnit);
  const setWeightUnit = useSettings((s) => s.setWeightUnit);
  const setVolumeUnit = useSettings((s) => s.setVolumeUnit);
  const signOut = useSession((s) => s.signOut);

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

      <View className="gap-3">
        <ListRow icon={BellRing} iconTone="water" title="Reminders" onPress={() => router.push("/reminders")} />
        <ListRow icon={Languages} iconTone="sage" title="Language" value="English" onPress={() => toast.show({ message: "More languages are coming soon" })} />
        <ListRow icon={KeyRound} iconTone="pink" title="Change password" onPress={() => router.push("/change-password")} />
      </View>

      <Button label="Log out" icon={LogOut} variant="secondary" block onPress={signOut} />
      <Text variant="bodySm" tone="muted" className="text-center">
        BestLife {Constants.expoConfig?.version ?? ""}
      </Text>
    </Screen>
  );
}
