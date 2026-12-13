import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

import { Text } from "./text";

export type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

export function SegmentedControl<T extends string>({ options, value, onChange, className }: SegmentedControlProps<T>) {
  return (
    <View className={cn("h-12 flex-row rounded-full border border-line bg-surface p-1", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              haptics.select();
              onChange(option.value);
            }}
            className={cn("flex-1 items-center justify-center rounded-full", active && "bg-forest")}
          >
            <Text variant="label" className={active ? "text-surface" : "text-muted"}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
