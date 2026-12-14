import { Blend, Citrus, Coffee, CupSoda, Droplet, Flame, GlassWater, Leaf, Milk, Snowflake, Sparkles, Zap } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";

const ICONS: Record<string, LucideIcon> = { Droplet, Coffee, CupSoda, GlassWater, Milk, Sparkles, Blend, Zap, Leaf, Citrus, Flame, Snowflake };

/** DrinkType.icon is a string so data stays serializable; resolve it here. */
export const drinkIcon = (name: string): LucideIcon => ICONS[name] ?? Droplet;
