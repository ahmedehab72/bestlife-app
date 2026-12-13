import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { cn } from "@/lib/cn";

const fill = {
  pink: "bg-pink",
  forest: "bg-forest",
  water: "bg-water",
  food: "bg-food",
  sage: "bg-sage",
} as const;

export type ProgressBarProps = {
  /** 0 → 1 */
  progress: number;
  color?: keyof typeof fill;
  className?: string;
};

export function ProgressBar({ progress, color = "pink", className }: ProgressBarProps) {
  const value = useSharedValue(0);

  useEffect(() => {
    value.value = withTiming(Math.min(Math.max(progress, 0), 1), { duration: 600 });
  }, [progress, value]);

  const style = useAnimatedStyle(() => ({ width: `${value.value * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      className={cn("h-2 overflow-hidden rounded-full bg-line", className)}
    >
      <Animated.View style={style} className={cn("h-full rounded-full", fill[color])} />
    </View>
  );
}
