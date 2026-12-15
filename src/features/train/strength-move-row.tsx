import { useRouter } from "expo-router";
import { ArrowDown, ArrowUp, Repeat2 } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Photo } from "@/components/photo";
import { Icon, Text } from "@/components/ui";
import { MoveMedia } from "@/features/moves/move-media";
import { useMove } from "@/lib/catalog";
import type { Target } from "@/lib/training";
import { useUnits } from "@/store/settings";
import type { PlannedMove } from "@/types";

import { ADVICE_TEXT } from "./use-training";

/** One exercise of a gym day: animation, the part it trains, and today's sets × reps × weight with the reason. */
export function StrengthMoveRow({ move, target, onSwap }: { move: PlannedMove; target: Target; onSwap?: () => void }) {
  const router = useRouter();
  const lib = useMove(move.moveId);
  const { weight } = useUnits();
  // "First time" advice is about weight, so it makes no sense for bodyweight moves.
  const showAdvice = target.advice !== "hold" && !(target.advice === "first" && target.kg === 0);

  return (
    <View className="flex-row items-center gap-2 rounded-card border border-line bg-surface p-3">
      <Pressable
        disabled={!lib}
        accessibilityRole="button"
        accessibilityLabel={`How to do ${move.name}`}
        onPress={() => router.push({ pathname: "/move/[id]", params: { id: move.moveId } })}
        className="flex-1 flex-row items-center gap-3 active:opacity-70"
      >
        {lib ? <MoveMedia move={lib} className="size-[84px] rounded-2xl" /> : <Photo name="cat-gym" className="size-[84px] rounded-2xl bg-line" />}
        <View className="flex-1 gap-0.5">
          <Text variant="bodySm" tone="accent">
            {move.focus}
          </Text>
          <Text variant="label" numberOfLines={2}>
            {move.name}
          </Text>
          <View className="flex-row flex-wrap items-center gap-x-1.5">
            <Text variant="h3">
              {target.sets} × {target.reps}
              {move.unit === "sec" ? " s" : ""}
              {target.kg ? ` · ${weight(target.kg)}` : ""}
            </Text>
            {target.advice === "up" ? <Icon icon={ArrowUp} size={16} color="pink" /> : null}
            {target.advice === "down" ? <Icon icon={ArrowDown} size={16} color="muted" /> : null}
          </View>
          {showAdvice ? (
            <Text variant="bodySm" tone="muted">
              {ADVICE_TEXT[target.advice]}
            </Text>
          ) : null}
        </View>
      </Pressable>
      {onSwap ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Swap ${move.name}`}
          onPress={onSwap}
          className="size-11 items-center justify-center rounded-full bg-background active:opacity-70"
        >
          <Icon icon={Repeat2} size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}
