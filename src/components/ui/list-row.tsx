import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";

import { Icon } from "./icon";
import { Text } from "./text";

export type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  /** Background tint for the icon bubble. */
  iconTone?: "pink" | "water" | "food" | "sage";
  /** Text shown at the end (e.g. "250 ml"). */
  value?: string;
  /** Shows a chevron and makes the row tappable. */
  onPress?: () => void;
  className?: string;
};

const bubble = {
  pink: "bg-pink-soft",
  water: "bg-water-soft",
  food: "bg-food-soft",
  sage: "bg-sage-soft",
} as const;

export function ListRow({ title, subtitle, icon, iconTone = "sage", value, onPress, className }: ListRowProps) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      className={cn("min-h-16 flex-row items-center gap-3 py-2", onPress && "active:opacity-70", className)}
    >
      {icon ? (
        <View className={cn("size-11 items-center justify-center rounded-full", bubble[iconTone])}>
          <Icon icon={icon} size={20} />
        </View>
      ) : null}
      <View className="flex-1">
        <Text variant="h3">{title}</Text>
        {subtitle ? (
          <Text variant="bodySm" tone="muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? <Text variant="label">{value}</Text> : null}
      {onPress ? <Icon icon={ChevronRight} size={18} color="muted" /> : null}
    </Pressable>
  );
}
