import { View } from "react-native";

import { cn } from "@/lib/cn";

import { Text } from "./text";

export type OTPInputProps = {
  value: string;
  length?: number;
  error?: boolean;
  className?: string;
};

/** Display-only code boxes — pair with `NumPad` to enter the digits. */
export function OTPInput({ value, length = 4, error, className }: OTPInputProps) {
  return (
    <View className={cn("flex-row justify-center gap-3", className)}>
      {Array.from({ length }, (_, i) => {
        const active = i === value.length;
        return (
          <View
            key={i}
            className={cn(
              "size-16 items-center justify-center rounded-2xl border-[1.5px] bg-surface",
              error ? "border-danger" : active ? "border-pink" : value[i] ? "border-forest" : "border-line",
            )}
          >
            <Text variant="h1">{value[i] ?? ""}</Text>
          </View>
        );
      })}
    </View>
  );
}
