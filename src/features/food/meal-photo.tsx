import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { userPhotoUrl } from "@/lib/user-photos";

type Props = { photoUri?: string; imagePath?: string; className?: string; fallback?: React.ReactNode };

/** A meal's photo: the file on this device, else the account's copy. Shows `fallback` when there is none. Size comes from `className`. */
export function MealPhoto({ photoUri, imagePath, className = "", fallback = null }: Props) {
  const [localFailed, setLocalFailed] = useState(false);
  const [remote, setRemote] = useState<string | null>(null);
  const local = localFailed ? undefined : photoUri;
  const wanted = local ? undefined : imagePath;

  useEffect(() => {
    if (!wanted) return;
    let live = true;
    void userPhotoUrl(wanted).then((u) => {
      if (live) setRemote(u);
    });
    return () => {
      live = false;
    };
  }, [wanted]);

  const uri = local ?? (wanted ? remote : null);
  if (!uri) return fallback ? <View className={className}>{fallback}</View> : null;
  return (
    <View className={`overflow-hidden bg-line ${className}`}>
      <Image
        source={local || !wanted ? { uri } : { uri, cacheKey: wanted }}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        transition={150}
        onError={() => (local ? setLocalFailed(true) : setRemote(null))}
      />
    </View>
  );
}
