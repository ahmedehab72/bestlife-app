import { Flame } from "lucide-react-native";
import { View } from "react-native";

import { Icon, Text } from "@/components/ui";

function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** "Good morning, Sara" + the streak badge. */
export function Greeting({ name, streak }: { name?: string; streak: number }) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-1 gap-0.5">
        <Text variant="bodySm" tone="muted">
          {greetingFor(new Date().getHours())}
        </Text>
        <Text variant="h1" numberOfLines={1}>
          {name ?? "Friend"}
        </Text>
      </View>
      <View
        accessibilityLabel={`${streak} day streak`}
        className="h-11 flex-row items-center gap-1.5 rounded-full bg-pink-soft px-4"
      >
        <Icon icon={Flame} size={18} color="pink" />
        <Text variant="label">{streak}</Text>
      </View>
    </View>
  );
}
