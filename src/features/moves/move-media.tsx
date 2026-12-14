import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";

import { Photo } from "@/components/photo";
import { CATEGORY_IMAGE } from "@/data/exercises";
import type { Move } from "@/types";

type Props = {
  move: Pick<Move, "category" | "gifUrl" | "frames">;
  /** Size and shape, e.g. "h-[260px] w-full rounded-[24px]". */
  className?: string;
};

export function MoveMedia({ move, className = "" }: Props) {
  const sources = [...new Set([move.gifUrl ?? "", ...move.frames].map((uri) => uri.trim()).filter(Boolean))];

  return (
    <MoveImage key={JSON.stringify(sources)} sources={sources} category={move.category} className={className} />
  );
}

function MoveImage({ sources, category, className }: { sources: string[]; category: Move["category"]; className: string }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const uri = sources[sourceIndex];
  if (!uri) return <Photo name={CATEGORY_IMAGE[category]} className={`bg-line ${className}`} />;

  return (
    <View className={`overflow-hidden bg-surface ${className}`}>
      <Image
        key={uri}
        source={uri}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        onError={() => setSourceIndex((current) => Math.max(current, sourceIndex + 1))}
      />
    </View>
  );
}
