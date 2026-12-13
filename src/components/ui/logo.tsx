import Svg, { Path } from "react-native-svg";

import { useColor } from "@/lib/use-color";

export type LogoProps = {
  size?: number;
  /** "brand" = forest B + pink leaf. "light" = cream B (for dark backgrounds). */
  variant?: "brand" | "light";
};

/** BestLife mark: a letter B with a leaf sprouting from it. */
export function Logo({ size = 96, variant = "brand" }: LogoProps) {
  const forest = useColor("forest");
  const pink = useColor("pink");
  const cream = useColor("background");
  const letter = variant === "brand" ? forest : cream;
  const vein = variant === "brand" ? cream : forest;

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="BestLife">
      <Path
        d="M66 70 V176 M66 70 H104 a26 26 0 0 1 0 52 H66 M66 122 H110 a27 27 0 0 1 0 54 H66"
        stroke={letter}
        strokeWidth={20}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M66 62 C64 34 86 14 124 16 C122 48 98 66 66 62 Z" fill={pink} />
      <Path d="M70 58 C84 44 98 34 116 24" stroke={vein} strokeWidth={4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
