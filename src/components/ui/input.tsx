import type { LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { TextInput, type TextInputProps, View } from "react-native";

import { cn } from "@/lib/cn";

import { Icon } from "./icon";
import { Text } from "./text";

export type InputProps = TextInputProps & {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  /** Element rendered at the end of the field (e.g. a show/hide password button). */
  trailing?: React.ReactNode;
  className?: string;
};

export function Input({ label, icon, error, trailing, className, onFocus, onBlur, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View className={cn("gap-2", className)}>
      {label ? <Text variant="label">{label}</Text> : null}
      <View
        className={cn(
          "h-14 flex-row items-center gap-3 rounded-control border bg-surface px-4",
          focused ? "border-forest" : "border-line",
          error && "border-danger",
        )}
      >
        {icon ? <Icon icon={icon} size={20} color={focused ? "forest" : "muted"} /> : null}
        <TextInput
          underlineColorAndroid="transparent"
          className="flex-1 font-sans text-base text-forest"
          placeholderTextColorClassName="accent-muted/60"
          selectionColorClassName="accent-pink"
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {trailing}
      </View>
      {error ? (
        <Text variant="bodySm" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
