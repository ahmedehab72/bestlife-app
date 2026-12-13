import { useRouter } from "expo-router";
import { useEffect } from "react";
import { PartyPopper } from "lucide-react-native";
import { View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { Button, Icon, Text } from "@/components/ui";
import { haptics } from "@/lib/haptics";
import { useTodaySummary } from "@/store/selectors";

/** Celebration shown once per day when the water goal is reached. */
export default function GoalReached() {
  const router = useRouter();
  const { goals } = useTodaySummary();

  useEffect(() => {
    haptics.success();
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-forest/60 px-6">
      <Animated.View
        entering={ZoomIn.springify().damping(14)}
        className="w-full items-center gap-4 rounded-[32px] bg-background p-8"
      >
        <View className="size-24 items-center justify-center rounded-full bg-water-soft">
          <Icon icon={PartyPopper} size={44} color="water" />
        </View>
        <Text variant="h1" className="text-center">
          Goal reached!
        </Text>
        <Text tone="muted" className="text-center">
          You hit your {goals ? goals.waterMl.toLocaleString("en-US") : ""} ml water goal today. Your body thanks you.
        </Text>
        <Button label="Awesome" block onPress={() => router.back()} />
      </Animated.View>
    </View>
  );
}
