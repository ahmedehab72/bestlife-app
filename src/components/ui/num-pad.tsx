import { Delete } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

import { Icon } from "./icon";
import { Text } from "./text";

const ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "back"],
] as const;

export type NumPadProps = {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  /** Hide the "." key (e.g. for OTP codes). */
  hideDecimal?: boolean;
  className?: string;
};

export function NumPad({ onDigit, onBackspace, hideDecimal, className }: NumPadProps) {
  return (
    <View className={cn("gap-2", className)}>
      {ROWS.map((row, r) => (
        <View key={r} className="flex-row gap-2">
          {row.map((key) => {
            const hidden = key === "." && hideDecimal;
            return (
              <Pressable
                key={key}
                disabled={hidden}
                accessibilityRole="button"
                accessibilityLabel={key === "back" ? "Delete" : key}
                onPress={() => {
                  haptics.tap();
                  if (key === "back") onBackspace();
                  else onDigit(key);
                }}
                className={cn("h-16 flex-1 items-center justify-center rounded-2xl active:bg-line/60", hidden && "opacity-0")}
              >
                {key === "back" ? <Icon icon={Delete} size={24} /> : <Text variant="h2">{key}</Text>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
