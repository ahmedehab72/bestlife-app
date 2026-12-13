import type { LucideIcon } from "lucide-react-native";

import { useColor, type ColorToken } from "@/lib/use-color";

export type IconProps = {
  /** Any icon from `lucide-react-native`, e.g. `icon={Droplet}`. */
  icon: LucideIcon;
  size?: number;
  color?: ColorToken;
  strokeWidth?: number;
};

export function Icon({ icon: Glyph, size = 22, color = "forest", strokeWidth = 2 }: IconProps) {
  return <Glyph size={size} color={useColor(color)} strokeWidth={strokeWidth} />;
}
