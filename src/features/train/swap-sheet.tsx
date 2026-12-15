import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";

import { BottomSheet, Text } from "@/components/ui";
import { MoveMedia } from "@/features/moves/move-media";
import { useMoves } from "@/lib/catalog";
import type { Move, PlannedMove } from "@/types";

type Props = {
  /** The exercise being replaced; null keeps the sheet closed. */
  move: PlannedMove | null;
  /** Exercises already in the session. */
  used: string[];
  onPick: (next: PlannedMove) => void;
  onClose: () => void;
};

/** Other exercises for the same muscle, closest targets first (e.g. when the machine is busy). */
export function SwapSheet({ move, used, onPick, onClose }: Props) {
  const library = useMoves();
  const { height } = useWindowDimensions();
  const current = library.find((m) => m.id === move?.moveId);
  const shares = (m: Move) => m.primaryMuscles.filter((x) => current?.primaryMuscles.includes(x)).length;
  const options = current
    ? library.filter((m) => m.category === "gym" && m.muscle === current.muscle && !used.includes(m.id)).sort((a, b) => shares(b) - shares(a))
    : [];

  const pick = (m: Move) => {
    if (!move) return;
    const hold = m.id.endsWith("plank");
    // Reps and seconds aren't interchangeable, so switching between them needs a new range.
    const range = hold === (move.unit === "sec") ? {} : hold ? { repsMin: 30, repsMax: 60 } : { repsMin: 10, repsMax: 15 };
    onPick({ ...move, ...range, moveId: m.id, name: m.name, focus: m.primaryMuscles.join(", "), unit: hold ? "sec" : "reps" });
  };

  return (
    <BottomSheet visible={!!move} onClose={onClose} title="Swap exercise">
      <ScrollView style={{ maxHeight: height * 0.55 }} contentContainerClassName="gap-2 pb-2">
        {options.length === 0 ? <Text tone="muted">No other exercise for this muscle yet.</Text> : null}
        {options.map((m) => (
          <Pressable
            key={m.id}
            accessibilityRole="button"
            onPress={() => pick(m)}
            className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-3 active:bg-line/30"
          >
            <MoveMedia move={m} className="size-14 rounded-2xl" />
            <View className="flex-1">
              <Text variant="label">{m.name}</Text>
              <Text variant="bodySm" tone="muted">
                {[m.primaryMuscles.join(", "), m.equipment].filter(Boolean).join(" · ")}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}
