import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button, Logo, Screen, Text } from "@/components/ui";

export default function Welcome() {
  const router = useRouter();

  return (
    <Screen
      scroll={false}
      footer={
        <View className="gap-3 pb-2">
          <Button label="Get started" block onPress={() => router.push("/sign-up")} />
          <Button label="I already have an account" variant="secondary" block onPress={() => router.push("/login")} />
        </View>
      }
    >
      <View className="flex-1 items-center justify-center gap-6">
        <Logo size={132} />
        <View className="items-center gap-3 px-4">
          <Text variant="display" className="text-center">
            Your whole day,{"\n"}in one place
          </Text>
          <Text tone="muted" className="text-center">
            Track workouts, water and meals — and see how every habit adds up.
          </Text>
        </View>
      </View>
    </Screen>
  );
}
