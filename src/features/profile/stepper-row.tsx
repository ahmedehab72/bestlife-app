import { Minus, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Icon, Text } from "@/components/ui";
import { haptics } from "@/lib/haptics";

type Props = {
  label: string;
  /** Already formatted, e.g. "2,650 ml". */
  display: string;
  onDecrease: () => void;
  onIncrease: () => void;
};

/** Label on the left, − value + on the right. */
export function StepperRow({ label, display, onDecrease, onIncrease }: Props) {
  const press = (fn: () => void) => () => {
    haptics.select();
    fn();
  };
  return (
    <View className="flex-row items-center justify-between rounded-card border border-line bg-surface px-4 py-3">
      <Text variant="label" className="flex-1">
        {label}
      </Text>
      <View className="flex-row items-center gap-3">
        <Pressable hitSlop={4} accessibilityLabel={`Decrease ${label}`} onPress={press(onDecrease)} className="size-10 items-center justify-center rounded-full border border-line active:opacity-70">
          <Icon icon={Minus} size={18} />
        </Pressable>
        <Text variant="label" className="min-w-[84px] text-center">
          {display}
        </Text>
        <Pressable hitSlop={4} accessibilityLabel={`Increase ${label}`} onPress={press(onIncrease)} className="size-10 items-center justify-center rounded-full border border-line active:opacity-70">
          <Icon icon={Plus} size={18} />
        </Pressable>
      </View>
    </View>
  );
}
