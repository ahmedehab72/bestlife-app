import { Image } from "expo-image";
import { Camera } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { Icon } from "@/components/ui";
import type { Checkin } from "@/types";

import { signedPhotoUrl } from "./checkin-sync";

/** Where to load a check-in's photo from: the file on this device, else a signed URL from the server. */
export function useCheckinPhoto(c: Pick<Checkin, "photoUri" | "photoPath"> | undefined): string | null {
  const [remote, setRemote] = useState<string | null>(null);
  const path = c?.photoUri ? undefined : c?.photoPath;
  useEffect(() => {
    let live = true;
    if (path) void signedPhotoUrl(path).then((u) => live && setRemote(u));
    return () => {
      live = false;
    };
  }, [path]);
  return c?.photoUri ?? (path ? remote : null);
}

/** A check-in's photo (or a placeholder when it has none). Size and shape come from `className`. */
export function CheckinPhoto({ checkin, className = "" }: { checkin: Checkin | undefined; className?: string }) {
  const uri = useCheckinPhoto(checkin);
  return (
    <View className={`items-center justify-center overflow-hidden bg-line ${className}`}>
      {uri ? <Image source={{ uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={150} /> : <Icon icon={Camera} size={22} color="muted" />}
    </View>
  );
}
