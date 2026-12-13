import { useRouter } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";

import { Logo, Text } from "@/components/ui";

/** Animated logo, then on to Welcome. */
export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.replace("/welcome"), 1600);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background">
      <Animated.View entering={ZoomIn.springify().damping(14)}>
        <Logo size={120} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(300)} className="items-center gap-1">
        <Text variant="h1">BestLife</Text>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(700)}>
        <Text tone="muted">Move. Hydrate. Eat well.</Text>
      </Animated.View>
    </View>
  );
}
