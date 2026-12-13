import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Logo, Text } from "@/components/ui";
import { IMAGES } from "@/data/images";

/** Landing page: full-bleed photo, logo and Get Started (as in the HealthSync design). */
export default function Welcome() {
  const router = useRouter();

  return (
    <View style={{ flex: 1 }} className="bg-forest">
      <Image
        source={IMAGES["bg-landing"]}
        resizeMode="cover"
        accessible={false}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
      />
      <View pointerEvents="none" className="absolute inset-0 bg-forest/75" />
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 16 }} edges={["top", "bottom"]}>
        <View style={{ flex: 1 }} className="items-center justify-center gap-4">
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
    </View>
  );
}
