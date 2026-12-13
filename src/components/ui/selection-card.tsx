import { Check, type LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

import { Icon } from "./icon";
import { Text } from "./text";

export type SelectionCardProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  selected?: boolean;
  onPress?: () => void;
  className?: string;
};

/** Selectable option card — used across onboarding (interests, activity level, goal…). */
export function SelectionCard({ title, description, icon, selected, onPress, className }: SelectionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={() => {
        haptics.select();
        onPress?.();
      }}
      className={cn(
        "flex-row items-center gap-4 rounded-card border-[1.5px] p-4",
        selected ? "border-forest bg-surface" : "border-line bg-surface active:bg-line/30",
        className,
      )}
    >
      {icon ? (
        <View className={cn("size-12 items-center justify-center rounded-2xl", selected ? "bg-pink-soft" : "bg-background")}>
          <Icon icon={icon} size={22} />
        </View>
      ) : null}
      <View className="flex-1">
        <Text variant="h3">{title}</Text>
        {description ? (
          <Text variant="bodySm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      <View
        className={cn(
          "size-6 items-center justify-center rounded-full border-[1.5px]",
          selected ? "border-pink bg-pink" : "border-line",
        )}
      >
        {selected ? <Icon icon={Check} size={14} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}
