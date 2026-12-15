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
  /** Without a GIF, switch between the start and end photos so the movement is clear. For large views. */
  animate?: boolean;
};

const FRAME_MS = 900;

export function MoveMedia({ move, className = "", animate = false }: Props) {
  const gif = move.gifUrl?.trim();
  const frames = move.frames.map((f) => f.trim()).filter(Boolean);
  const [failed, setFailed] = useState(false);
  const sources = [...new Set([move.gifUrl ?? "", ...move.frames].map((uri) => uri.trim()).filter(Boolean))];

  if (animate && !gif && frames.length > 1 && !failed) return <FrameLoop frames={frames.slice(0, 2)} className={className} onError={() => setFailed(true)} />;
  return (
    <MoveImage gif={gif} key={JSON.stringify(sources)} sources={sources} category={move.category} className={className} />
  );
}

function FrameLoop({ frames, className, onError }: { frames: string[]; className: string; onError: () => void }) {
  const [second, setSecond] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setSecond((s) => !s), FRAME_MS);
    return () => clearInterval(t);
  }, []);
  // Both photos stay mounted, so switching never flashes.
  return (
    <View className={`overflow-hidden bg-surface ${className}`}>
      {frames.map((uri, i) => (
        <Image key={uri} source={uri} onError={onError} contentFit="cover" style={{ position: "absolute", inset: 0, opacity: i === 0 || second ? 1 : 0 }} />
      ))}
    </View>
  );
}

function MoveImage({ sources, gif, category, className }: { sources: string[]; gif?: string; category: Move["category"]; className: string }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const uri = sources[sourceIndex];
  if (!uri) return <Photo name={CATEGORY_IMAGE[category]} className={`bg-line ${className}`} />;

  return (
    <View className={`overflow-hidden ${uri === gif ? "bg-white" : "bg-surface"} ${className}`}>
      <Image
        key={uri}
        source={uri}
        style={{ width: "100%", height: "100%" }}
        // GIFs are drawings on white: show the whole body instead of cropping it.
        contentFit={uri === gif ? "contain" : "cover"}
        onError={() => setSourceIndex((current) => Math.max(current, sourceIndex + 1))}
      />
    </View>
  );
}
