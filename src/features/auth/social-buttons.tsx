import { Pressable, View } from "react-native";

import { Text, useToast } from "@/components/ui";
import { haptics } from "@/lib/haptics";

/** "Or Login With" + full-width Google / Facebook buttons (visual only in the MVP, see docs/plan/00). */
export function SocialButtons({ label = "Or Login With" }: { label?: string }) {
  const toast = useToast();
  const press = (name: string) => () => {
    haptics.tap();
    toast.show({ message: `${name} sign-in is coming soon` });
  };

  return (
    <View className="gap-4">
      <Text variant="bodySm" className="text-center">
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Connect with Google"
        onPress={press("Google")}
        className="h-14 flex-row items-center justify-center gap-3 rounded-control border border-line bg-white active:opacity-80"
      >
        <Text variant="h3" className="text-[#4285F4]">
          G
        </Text>
        <Text variant="label" className="text-[#1f1f1f]">
          Connect With Google
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Connect with Facebook"
        onPress={press("Facebook")}
        className="h-14 flex-row items-center justify-center gap-3 rounded-control bg-[#4267B2] active:opacity-80"
      >
        <Text variant="h3" className="text-white">
          f
        </Text>
        <Text variant="label" className="text-white">
          Connect With Facebook
        </Text>
      </Pressable>
    </View>
  );
}
