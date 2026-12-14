import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, SegmentedControl, Text } from "@/components/ui";
import { formatShortDate } from "@/lib/date";
import { useUnits } from "@/store/settings";
import type { Checkin } from "@/types";

import { useCheckinPhoto } from "./checkin-photo";

function Shot({ checkin, label }: { checkin: Checkin; label: string }) {
  const uri = useCheckinPhoto(checkin);
  const { weight } = useUnits();
  return (
    <View className="flex-1 gap-2">
      <View className="flex-1 overflow-hidden rounded-3xl bg-forest">
        {uri ? <Image source={{ uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" /> : null}
      </View>
      <View className="items-center">
        <Text variant="label" tone="inverse">
          {label} · {formatShortDate(checkin.date)}
        </Text>
        {checkin.kg != null ? (
          <Text variant="caption" className="text-surface/70">
            {weight(checkin.kg)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Full-screen photo; "Compare" puts the first photo next to it. */
export function PhotoViewer({ checkin, first, onClose }: { checkin: Checkin | null; first: Checkin | undefined; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"single" | "compare">("single");
  const canCompare = !!first && !!checkin && first.id !== checkin.id;

  return (
    <Modal visible={!!checkin} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }} className="flex-1 gap-4 bg-forest px-4">
        <View className="flex-row items-center justify-between">
          {canCompare ? (
            <SegmentedControl
              className="w-56"
              options={[
                { value: "single", label: "Photo" },
                { value: "compare", label: "Compare" },
              ]}
              value={mode}
              onChange={setMode}
            />
          ) : (
            <View />
          )}
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} className="size-11 items-center justify-center rounded-full bg-surface/90">
            <Icon icon={X} size={22} />
          </Pressable>
        </View>
        {checkin ? (
          <View className="flex-1 flex-row gap-3">
            {mode === "compare" && canCompare ? <Shot checkin={first} label="Before" /> : null}
            <Shot checkin={checkin} label={mode === "compare" && canCompare ? "After" : "Photo"} />
          </View>
        ) : null}
        {checkin?.note ? (
          <Text tone="inverse" className="text-center">
            {checkin.note}
          </Text>
        ) : null}
      </View>
    </Modal>
  );
}
