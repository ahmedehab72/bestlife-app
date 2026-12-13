import { useRouter } from "expo-router";
import { ImageBackground, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Logo, Text } from "@/components/ui";
import { IMAGES } from "@/data/images";

/** Landing page: full-bleed photo, logo and Get Started (as in the HealthSync design). */
export default function Welcome() {
  const router = useRouter();

  return (
    <ImageBackground source={IMAGES["bg-landing"]} resizeMode="cover" className="flex-1">
      <View className="absolute inset-0 bg-forest/75" />
      <SafeAreaView className="flex-1 justify-between px-5 pb-4" edges={["top", "bottom"]}>
        <View />
        <View className="items-center gap-4">
          <Logo size={120} variant="light" />
          <Text variant="display" tone="inverse">
            BestLife
          </Text>
          <Text className="text-center text-surface/80">Move. Hydrate. Eat well.</Text>
        </View>
        <View className="gap-3">
          <Button label="Get Started" block onPress={() => router.push("/sign-up")} />
          <Pressable accessibilityRole="button" onPress={() => router.push("/login")} className="h-12 items-center justify-center">
            <Text variant="label" tone="inverse">I already have an account</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}
