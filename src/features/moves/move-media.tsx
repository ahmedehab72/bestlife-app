import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { Photo } from "@/components/photo";
import { CATEGORY_IMAGE } from "@/data/exercises";
import type { Move } from "@/types";

type Props = {
  move: Pick<Move, "category" | "gifUrl" | "frames">;
  /** Size and shape, e.g. "h-[260px] w-full rounded-[24px]". */
  className?: string;
  /** Flip speed for two-frame moves (ms). */
  interval?: number;
};

/**
 * Animated picture of a move: the admin's GIF when there is one, otherwise the two
 * start/end photos alternating so it still looks like a loop, otherwise the category photo.
 */
export function MoveMedia({ move, className = "", interval = 700 }: Props) {
  const [frame, setFrame] = useState(0);
  const flip = !move.gifUrl && move.frames.length > 1;

  useEffect(() => {
    if (!flip) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % move.frames.length), interval);
    return () => clearInterval(t);
  }, [flip, move.frames.length, interval]);

  const uri = move.gifUrl ?? move.frames[flip ? frame : 0];
  if (!uri) return <Photo name={CATEGORY_IMAGE[move.category]} className={`bg-line ${className}`} />;

  return (
    <View className={`overflow-hidden bg-surface ${className}`}>
      <Image source={{ uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={150} recyclingKey={uri} />
    </View>
  );
}
