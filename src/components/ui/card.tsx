import { View, type ViewProps } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/cn";

const card = tv({
  base: "rounded-card p-4",
  variants: {
    tone: {
      surface: "border border-line bg-surface",
      dark: "bg-forest",
      pink: "bg-pink",
      water: "bg-water-soft",
      food: "bg-food-soft",
      sage: "bg-sage-soft",
    },
  },
  defaultVariants: { tone: "surface" },
});

export type CardProps = ViewProps & VariantProps<typeof card>;

export function Card({ tone, className, ...props }: CardProps) {
  return <View className={cn(card({ tone }), className)} {...props} />;
}
