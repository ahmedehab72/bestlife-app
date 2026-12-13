import { useEffect, useRef } from "react";
import { FlatList, type NativeScrollEvent, type NativeSyntheticEvent, View } from "react-native";

import { haptics } from "@/lib/haptics";

import { Text } from "./text";

const ITEM_HEIGHT = 52;
const VISIBLE = 5;

export type WheelPickerProps = {
  values: readonly number[];
  value: number;
  onChange: (value: number) => void;
  /** Text appended to the selected value, e.g. "years". */
  suffix?: string;
};

/** Vertical snap picker (age, time…). The centered row is the selected value. */
export function WheelPicker({ values, value, onChange, suffix }: WheelPickerProps) {
  const ref = useRef<FlatList<number>>(null);
  const pad = ITEM_HEIGHT * Math.floor(VISIBLE / 2);

  useEffect(() => {
    const index = Math.max(values.indexOf(value), 0);
    ref.current?.scrollToOffset({ offset: index * ITEM_HEIGHT, animated: false });
    // Only position on mount; later changes come from the user's own scrolling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const next = values[Math.min(Math.max(index, 0), values.length - 1)];
    if (next !== value) {
      haptics.select();
      onChange(next);
    }
  };

  return (
    <View style={{ height: ITEM_HEIGHT * VISIBLE }} className="w-full justify-center">
      <View
        pointerEvents="none"
        style={{ height: ITEM_HEIGHT }}
        className="absolute inset-x-0 rounded-2xl border border-line bg-surface"
      />
      <FlatList
        ref={ref}
        data={values}
        keyExtractor={(item) => String(item)}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentContainerStyle={{ paddingVertical: pad }}
        getItemLayout={(_, index) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index })}
        onMomentumScrollEnd={handleEnd}
        onScrollEndDrag={handleEnd}
        renderItem={({ item }) => {
          const selected = item === value;
          return (
            <View style={{ height: ITEM_HEIGHT }} className="flex-row items-center justify-center gap-2">
              <Text variant={selected ? "h1" : "h2"} tone={selected ? "default" : "muted"} className={selected ? "" : "opacity-50"}>
                {item}
              </Text>
              {selected && suffix ? (
                <Text variant="label" tone="muted">
                  {suffix}
                </Text>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}
