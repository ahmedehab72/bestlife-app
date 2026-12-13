import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/cn";

const text = tv({
  base: "text-forest",
  variants: {
    variant: {
      display: "font-display text-5xl leading-[56px]",
      h1: "font-display text-3xl leading-[38px]",
      h2: "font-display-semibold text-2xl leading-[32px]",
      h3: "font-sans-bold text-lg leading-[24px]",
      body: "font-sans text-base leading-[24px]",
      bodySm: "font-sans text-sm leading-[20px]",
      label: "font-sans-medium text-sm leading-[20px]",
      caption: "font-sans-medium text-xs leading-[16px] uppercase tracking-wider",
      number: "font-display text-4xl leading-[44px]",
    },
    tone: {
      default: "",
      muted: "text-muted",
      accent: "text-pink-strong",
      inverse: "text-surface",
      danger: "text-danger",
    },
  },
  defaultVariants: { variant: "body", tone: "default" },
});

export type TextProps = RNTextProps & VariantProps<typeof text>;

export function Text({ variant, tone, className, ...props }: TextProps) {
  return <RNText className={cn(text({ variant, tone }), className)} {...props} />;
}
