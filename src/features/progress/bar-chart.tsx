import { View } from "react-native";

import { Text } from "@/components/ui";
import { cn } from "@/lib/cn";

type Props = {
  values: number[];
  labels: string[];
  /** Dashed line at this value (e.g. the daily goal). */
  goal?: number;
  color?: "bg-water" | "bg-food" | "bg-pink" | "bg-sage";
  height?: number;
};

/** Minimal bar chart made of Views — no chart library needed for 7–30 bars. */
export function BarChart({ values, labels, goal, color = "bg-water", height = 140 }: Props) {
  const max = Math.max(1, goal ?? 0, ...values) * 1.1;
  const dense = values.length > 10;

  return (
    <View>
      <View style={{ height }} className="flex-row items-end gap-1">
        {values.map((v, i) => (
          <View key={i} className="flex-1 justify-end" style={{ height }}>
            <View style={{ height: Math.max(v > 0 ? 3 : 0, (v / max) * height) }} className={cn("rounded-t-md", color)} />
          </View>
        ))}
        {goal ? (
          <View
            pointerEvents="none"
            style={{ bottom: (goal / max) * height }}
            className="absolute inset-x-0 border-t border-dashed border-forest/40"
          />
        ) : null}
      </View>
      <View className="mt-2 flex-row gap-1">
        {labels.map((l, i) => (
          <View key={i} className="flex-1 items-center">
            {!dense || i % 5 === 0 ? (
              <Text variant="caption" tone="muted" className="normal-case tracking-normal">
                {l}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
