import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { Icon, Text } from "@/components/ui";
import { haptics } from "@/lib/haptics";

/** Big −/+ buttons around a number that can also be typed. Made for sweaty hands between sets. */
export function Stepper({ label, value, step, onChange }: { label: string; value: number; step: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);

  const bump = (v: number) => {
    haptics.select();
    setDraft(null);
    onChange(Math.max(0, Math.round(v * 10) / 10));
  };
  const type = (t: string) => {
    const clean = t.replace(",", ".").replace(/[^0-9.]/g, "").slice(0, 5);
    setDraft(clean);
    const n = parseFloat(clean);
    if (Number.isFinite(n)) onChange(Math.min(999, n));
  };
  const round = "size-11 items-center justify-center rounded-full bg-surface active:bg-line";

  return (
    <View className="flex-1 items-center gap-1">
      <Text variant="bodySm" tone="muted">
        {label}
      </Text>
      <View className="w-full flex-row items-center justify-between rounded-full border border-line bg-background p-1">
        <Pressable accessibilityRole="button" accessibilityLabel={`Less ${label}`} onPress={() => bump(value - step)} className={round}>
          <Icon icon={Minus} size={18} />
        </Pressable>
        <TextInput
          accessibilityLabel={label}
          value={draft ?? String(value)}
          keyboardType="decimal-pad"
          selectTextOnFocus
          underlineColorAndroid="transparent"
          onChangeText={type}
          onBlur={() => setDraft(null)}
          className="min-w-0 flex-1 p-0 text-center font-sans-bold text-xl text-forest"
        />
        <Pressable accessibilityRole="button" accessibilityLabel={`More ${label}`} onPress={() => bump(value + step)} className={round}>
          <Icon icon={Plus} size={18} />
        </Pressable>
      </View>
    </View>
  );
}
