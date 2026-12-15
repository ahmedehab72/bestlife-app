import { Image } from "expo-image";
import { Camera } from "lucide-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { View } from "react-native";

import { Icon } from "@/components/ui";
import type { Checkin } from "@/types";

import { forgetSignedUrl, signedPhotoUrl } from "./checkin-sync";

/**
 * A check-in's photo, filling its parent. Uses the file on this device; if it's missing (reinstall, moved app folder)
 * it loads the account's copy through a signed URL, asking for a fresh URL once if that one fails.
 */
function PhotoImage({ photoUri, photoPath, fallback }: Pick<Checkin, "photoUri" | "photoPath"> & { fallback: ReactNode }) {
  const [localFailed, setLocalFailed] = useState(false);
  const [remote, setRemote] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const local = localFailed ? undefined : photoUri;
  const path = local ? undefined : photoPath;

  useEffect(() => {
    if (!path) return;
    let live = true;
    void signedPhotoUrl(path).then((u) => {
      if (live) setRemote(u);
    });
    return () => {
      live = false;
    };
  }, [path, attempt]);

  const uri = local ?? (path ? remote : null);
  if (!uri) return fallback;
  return (
    <Image
      source={{ uri }}
      style={{ width: "100%", height: "100%" }}
      contentFit="cover"
      transition={150}
      onError={() => {
        if (local) {
          setLocalFailed(true);
          return;
        }
        if (path) forgetSignedUrl(path);
        setRemote(null);
        if (attempt === 0) setAttempt(1);
      }}
    />
  );
}

export function CheckinImage({ checkin, fallback = null }: { checkin: Checkin | undefined; fallback?: ReactNode }) {
  if (!checkin) return fallback;
  // The key restarts loading when another photo is shown in the same place.
  return <PhotoImage key={checkin.photoUri ?? checkin.photoPath ?? checkin.id} photoUri={checkin.photoUri} photoPath={checkin.photoPath} fallback={fallback} />;
}

/** A check-in's photo (or a placeholder when it has none). Size and shape come from `className`. */
export function CheckinPhoto({ checkin, className = "" }: { checkin: Checkin | undefined; className?: string }) {
  return (
    <View className={`items-center justify-center overflow-hidden bg-line ${className}`}>
      <CheckinImage checkin={checkin} fallback={<Icon icon={Camera} size={22} color="muted" />} />
    </View>
  );
}
