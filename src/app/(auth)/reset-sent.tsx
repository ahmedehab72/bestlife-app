import { useLocalSearchParams, useRouter } from "expo-router";
import { MailCheck } from "lucide-react-native";
import { View } from "react-native";

import { Button, Icon, Screen, Text } from "@/components/ui";

export default function ResetSent() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();

  return (
    <Screen
      scroll={false}
      footer={<Button label="Back to log in" block onPress={() => router.replace("/login")} />}
    >
      <View className="flex-1 items-center justify-center gap-5 px-4">
        <View className="size-24 items-center justify-center rounded-full bg-pink-soft">
          <Icon icon={MailCheck} size={44} color="pink" />
        </View>
        <Text variant="h1" className="text-center">
          Check your inbox
        </Text>
        <Text tone="muted" className="text-center">
          We sent a password reset link to {email ?? "your email"}.
        </Text>
      </View>
    </Screen>
  );
}
