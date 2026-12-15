import { Flame } from "lucide-react-native";
import { View } from "react-native";

import { Icon, Text } from "@/components/ui";

function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** "Good morning" + name on the left, the streak badge under it, and whatever the screen puts on the right. */
export function Greeting({ name, streak, right }: { name?: string; streak: number; right?: React.ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text variant="bodySm" tone="muted">
            {greetingFor(new Date().getHours())}
          </Text>
          <View
            accessibilityLabel={`${streak} day streak`}
            className="h-6 flex-row items-center gap-1 rounded-full bg-pink-soft px-2"
          >
            <Icon icon={Flame} size={13} color="pink" />
            <Text variant="caption">{streak}</Text>
          </View>
        </View>
        <Text variant="h1" numberOfLines={1}>
          {name ?? "Friend"}
        </Text>
      </View>
      {right}
    </View>
  );
}
