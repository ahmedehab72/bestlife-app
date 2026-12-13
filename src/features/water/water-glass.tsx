import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Text } from "@/components/ui";
import { useUnits } from "@/store/settings";

const W = 200;
const H = 250;

/** A glass that fills with water as you hit your goal. */
export function WaterGlass({ progress, ml, goal }: { progress: number; ml: number; goal: number }) {
  const { volNum, volumeUnit } = useUnits();
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(Math.min(1, progress), { duration: 700 });
  }, [progress, fill]);

  const style = useAnimatedStyle(() => ({ height: fill.value * H }));

  return (
    <View className="items-center gap-4">
      <View
        style={{ width: W, height: H }}
        className="overflow-hidden rounded-b-[56px] rounded-t-[24px] border-[3px] border-water bg-water-soft"
      >
        <Animated.View style={style} className="absolute inset-x-0 bottom-0 bg-water" />
        <View className="absolute inset-0 items-center justify-center">
          <Text variant="display">{Math.round(progress * 100)}%</Text>
        </View>
      </View>
      <View className="items-center">
        <Text variant="h2">
          {volNum(ml).toLocaleString("en-US")} <Text tone="muted">/ {volNum(goal).toLocaleString("en-US")} {volumeUnit}</Text>
        </Text>
      </View>
    </View>
  );
}
