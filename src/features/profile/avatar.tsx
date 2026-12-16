import { Image } from "expo-image";
import { Camera } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { Icon, Text, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { useAvatar, type PickedPhoto } from "@/store/avatar";

import { avatarUrl, pickAvatar } from "./avatar-sync";

type CircleProps = { uri?: string; path?: string | null; name: string; className?: string; letter?: "h1" | "h3" };

/** Photo in a circle: this device's file, else the account's copy, else the first letter of the name. */
function Circle({ uri, path, name, className, letter = "h3" }: CircleProps) {
  const [localFailed, setLocalFailed] = useState(false);
  const [remote, setRemote] = useState<string | null>(null);
  const local = localFailed ? undefined : uri;
  const wanted = local ? null : path;

  useEffect(() => {
    if (!wanted) return;
    let live = true;
    void avatarUrl(wanted).then((u) => {
      if (live) setRemote(u);
    });
    return () => {
      live = false;
    };
  }, [wanted]);

  const shown = local ?? (wanted ? remote : null);
  return (
    <View className={cn("items-center justify-center overflow-hidden rounded-full bg-pink", className)}>
      {shown ? (
        <Image
          // The signed URL changes every hour; the path doesn't, so the photo is only downloaded once.
          source={local || !wanted ? { uri: shown } : { uri: shown, cacheKey: wanted }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          onError={() => (local ? setLocalFailed(true) : setRemote(null))}
        />
      ) : (
        <Text variant={letter}>{name.trim().charAt(0).toUpperCase() || "?"}</Text>
      )}
    </View>
  );
}

/** The signed-in user's photo, or their first letter. Size comes from `className`. */
export function Avatar(props: Pick<CircleProps, "name" | "className" | "letter">) {
  const uri = useAvatar((s) => s.photo?.uri);
  const path = useAvatar((s) => s.path);
  const pending = useAvatar((s) => s.pending);
  // A removal that hasn't synced yet must not bring the old photo back.
  const shownPath = pending && !uri ? null : path;
  return <Circle key={uri ?? shownPath ?? "none"} uri={uri} path={shownPath} {...props} />;
}

/** Tappable circle that opens the gallery, with an optional Remove link. */
export function AvatarPicker({ preview, hasPhoto, hint, onPick, onRemove }: {
  preview: React.ReactNode; hasPhoto: boolean; hint: string; onPick: (photo: PickedPhoto) => void; onRemove: () => void;
}) {
  const toast = useToast();
  const pick = async () => {
    haptics.tap();
    const res = await pickAvatar().catch(() => ({ error: "Couldn't open your photos. Please try again." }));
    if (!res) return;
    if ("error" in res) toast.show({ message: res.error });
    else onPick(res);
  };
  return (
    <View className="items-center gap-2">
      <Pressable accessibilityRole="button" accessibilityLabel={hasPhoto ? "Change photo" : "Add a photo"} onPress={() => void pick()} className="active:opacity-80">
        {preview}
        <View className="absolute bottom-0 right-0 size-9 items-center justify-center rounded-full border border-line bg-surface">
          <Icon icon={Camera} size={18} />
        </View>
      </Pressable>
      {hasPhoto ? (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onRemove}>
          <Text variant="label" tone="accent">
            Remove photo
          </Text>
        </Pressable>
      ) : (
        <Text variant="bodySm" tone="muted">
          {hint}
        </Text>
      )}
    </View>
  );
}
