import { Pressable, type PressableProps } from "react-native";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

import { Text } from "./text";

export type ChipProps = Omit<PressableProps, "children"> & {
  label: string;
  selected?: boolean;
  className?: string;
};

export function Chip({ label, selected, className, onPress, ...props }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={(e) => {
        haptics.select();
        onPress?.(e);
      }}
      className={cn(
        "h-10 items-center justify-center rounded-full border px-4",
        selected ? "border-forest bg-forest" : "border-line bg-surface active:bg-line/40",
        className,
      )}
      hitSlop={2}
      {...props}
    >
      <Text variant="label" className={selected ? "text-surface" : "text-forest"}>
        {label}
      </Text>
    </Pressable>
  );
}
