import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button, Logo, Screen, Text } from "@/components/ui";
import { usePendingSignup } from "@/features/auth/pending-signup";
import { useOnboardingDraft } from "@/features/onboarding/draft";
import { useUser } from "@/store/user";

export default function OnboardingStart() {
  const router = useRouter();
  const name = usePendingSignup((s) => s.name) || useUser.getState().user?.name;
  const reset = useOnboardingDraft((s) => s.reset);

  const begin = () => {
    reset();
    router.push({ pathname: "/[step]", params: { step: "1" } });
  };

  return (
    <Screen scroll={false} footer={<Button label="Let's go" block onPress={begin} />}>
      <View className="flex-1 items-center justify-center gap-6 px-2">
        <Logo size={110} />
        <Text variant="display" className="text-center">
          {name ? `Welcome, ${name.split(" ")[0]}` : "Welcome"}
        </Text>
        <Text tone="muted" className="text-center">
          12 quick questions and we&apos;ll build a plan for your workouts, water and meals. Takes about a minute.
        </Text>
      </View>
    </Screen>
  );
}
