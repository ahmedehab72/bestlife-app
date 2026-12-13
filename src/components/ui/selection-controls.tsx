import { Check } from "lucide-react-native";
import { Pressable, Switch, View } from "react-native";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

import { Icon } from "./icon";
import { Text } from "./text";

type ControlProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  className?: string;
};

export function Checkbox({ checked, onChange, label, className }: ControlProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => {
        haptics.select();
        onChange(!checked);
      }}
      className={cn("flex-row items-center gap-3", className)}
    >
      <View
        className={cn(
          "size-6 items-center justify-center rounded-lg border-[1.5px]",
          checked ? "border-pink bg-pink" : "border-line bg-surface",
        )}
      >
        {checked ? <Icon icon={Check} size={16} strokeWidth={3} /> : null}
      </View>
      {label ? <Text variant="bodySm">{label}</Text> : null}
    </Pressable>
  );
}

export function Radio({ checked, onChange, label, className }: ControlProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      onPress={() => {
        haptics.select();
        onChange(true);
      }}
      className={cn("flex-row items-center gap-3", className)}
    >
      <View
        className={cn(
          "size-6 items-center justify-center rounded-full border-[1.5px]",
          checked ? "border-pink" : "border-line bg-surface",
        )}
      >
        {checked ? <View className="size-3 rounded-full bg-pink" /> : null}
      </View>
      {label ? <Text variant="bodySm">{label}</Text> : null}
    </Pressable>
  );
}

export function Toggle({ checked, onChange, label, className }: ControlProps) {
  return (
    <View className={cn("flex-row items-center justify-between gap-3", className)}>
      {label ? <Text variant="body">{label}</Text> : null}
      <Switch
        value={checked}
        onValueChange={(next) => {
          haptics.select();
          onChange(next);
        }}
        trackColorOnClassName="accent-pink"
        trackColorOffClassName="accent-line"
        thumbColorClassName="accent-surface"
      />
    </View>
  );
}
