import type { LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

import { Icon } from "./icon";
import { Text } from "./text";

export type QuickAddTileProps = {
  label: string;
  caption?: string;
  icon: LucideIcon;
  selected?: boolean;
  onPress?: () => void;
  className?: string;
};

/** Small square tile for one-tap logging (e.g. "250 ml · Glass"). */
export function QuickAddTile({ label, caption, icon, selected, onPress, className }: QuickAddTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        haptics.tap();
        onPress?.();
      }}
      className={cn(
        "flex-1 items-center gap-2 rounded-card border-[1.5px] px-2 py-4",
        selected ? "border-forest bg-surface" : "border-line bg-surface active:bg-line/30",
        className,
      )}
    >
      <View className="size-10 items-center justify-center rounded-full bg-water-soft">
        <Icon icon={icon} size={20} color="water" />
      </View>
      <View className="items-center">
        <Text variant="label">{label}</Text>
        {caption ? (
          <Text variant="caption" tone="muted" className="normal-case tracking-normal">
            {caption}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
