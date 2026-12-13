import type { LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Pressable, type PressableProps, View } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import type { ColorToken } from "@/lib/use-color";

import { Icon } from "./icon";
import { Text } from "./text";

const button = tv({
  base: "flex-row items-center justify-center gap-2 rounded-full",
  variants: {
    variant: {
      primary: "bg-pink active:opacity-85",
      dark: "bg-forest active:opacity-85",
      secondary: "border-[1.5px] border-forest bg-transparent active:bg-forest/5",
      soft: "bg-pink-soft active:opacity-85",
      ghost: "bg-transparent active:bg-forest/5",
    },
    size: {
      lg: "h-14 px-7",
      md: "h-12 px-6",
      sm: "h-9 px-4",
    },
    block: { true: "w-full" },
    disabled: { true: "opacity-40" },
  },
  defaultVariants: { variant: "primary", size: "lg" },
});

const labelColor: Record<NonNullable<VariantProps<typeof button>["variant"]>, string> = {
  primary: "text-forest",
  dark: "text-surface",
  secondary: "text-forest",
  soft: "text-forest",
  ghost: "text-forest",
};

const iconColor: Record<NonNullable<VariantProps<typeof button>["variant"]>, ColorToken> = {
  primary: "forest",
  dark: "surface",
  secondary: "forest",
  soft: "forest",
  ghost: "forest",
};

export type ButtonProps = Omit<PressableProps, "children"> &
  Omit<VariantProps<typeof button>, "disabled"> & {
    label: string;
    icon?: LucideIcon;
    loading?: boolean;
    className?: string;
  };

export function Button({
  label,
  icon,
  loading,
  variant = "primary",
  size = "lg",
  block,
  disabled,
  className,
  onPress,
  ...props
}: ButtonProps) {
  const inactive = !!disabled || !!loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: !!loading }}
      disabled={inactive}
      onPress={(e) => {
        haptics.tap();
        onPress?.(e);
      }}
      hitSlop={size === "sm" ? 6 : undefined}
      className={cn(button({ variant, size, block, disabled: inactive }), className)}
      {...props}
    >
      {loading ? (
        <ActivityIndicator colorClassName="accent-forest" />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon ? <Icon icon={icon} size={size === "sm" ? 16 : 20} color={iconColor[variant!]} /> : null}
          <Text variant={size === "sm" ? "label" : "h3"} className={labelColor[variant!]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
