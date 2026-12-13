import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

import { cn } from "@/lib/cn";

import { Card } from "./card";
import { Icon } from "./icon";
import { ProgressBar } from "./progress-bar";
import { Text } from "./text";

const tint = {
  pink: { bg: "bg-pink-soft", icon: "pink", bar: "pink" },
  water: { bg: "bg-water-soft", icon: "water", bar: "water" },
  food: { bg: "bg-food-soft", icon: "food", bar: "food" },
  sage: { bg: "bg-sage-soft", icon: "sage", bar: "sage" },
} as const;

export type StatTileProps = {
  label: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  tone?: keyof typeof tint;
  /** 0 → 1. Omit to hide the bar. */
  progress?: number;
  className?: string;
};

export function StatTile({ label, value, unit, icon, tone = "pink", progress, className }: StatTileProps) {
  const t = tint[tone];

  return (
    <Card className={cn("gap-3", className)}>
      <View className="flex-row items-center justify-between">
        <Text variant="label" tone="muted">
          {label}
        </Text>
        <View className={cn("size-9 items-center justify-center rounded-full", t.bg)}>
          <Icon icon={icon} size={18} color={t.icon} />
        </View>
      </View>
      <View className="flex-row items-baseline gap-1">
        <Text variant="h1">{value}</Text>
        {unit ? (
          <Text variant="bodySm" tone="muted">
            {unit}
          </Text>
        ) : null}
      </View>
      {progress !== undefined ? <ProgressBar progress={progress} color={t.bar} /> : null}
    </Card>
  );
}
