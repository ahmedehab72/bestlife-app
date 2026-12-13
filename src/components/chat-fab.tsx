import { useRouter } from "expo-router";
import { Sparkles } from "lucide-react-native";
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/ui";
import { haptics } from "@/lib/haptics";

/** Floating button above the tab bar that opens the chat assistant. */
export function ChatFab() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open AI assistant"
      onPress={() => {
        haptics.tap();
        router.push("/chat");
      }}
      style={{ bottom: Math.max(bottom, 12) + 72 + 16 }}
      className="absolute right-5 size-14 items-center justify-center rounded-full bg-pink shadow-lg active:opacity-80"
    >
      <Icon icon={Sparkles} size={26} />
    </Pressable>
  );
}
