import { Image } from "react-native";

export type LogoProps = {
  size?: number;
  /** "brand" = forest B + pink leaf. "light" = cream B + pink leaf (for dark backgrounds). */
  variant?: "brand" | "light";
};

/** BestLife mark: a rounded letter B with a pink leaf sprouting from it. */
export function Logo({ size = 96, variant = "brand" }: LogoProps) {
  return (
    <Image
      source={
        variant === "brand"
          ? require("../../../assets/images/logo-mark.png")
          : require("../../../assets/images/logo-mark-light.png")
      }
      accessibilityLabel="BestLife"
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}
