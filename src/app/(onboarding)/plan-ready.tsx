import { View } from "react-native";

import { Photo } from "@/components/photo";
import { Button, Screen, Text } from "@/components/ui";
import { usePendingSignup } from "@/features/auth/pending-signup";
import { draftToGoals, draftToUser, useOnboardingDraft } from "@/features/onboarding/draft";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
import { useSettings } from "@/store/settings";
import { useUser } from "@/store/user";

/** The design's "Let's Get Started" page — saves the profile and goals, then opens the app. */
export default function PlanReady() {
  const draft = useOnboardingDraft();
  const { name, email } = usePendingSignup();

  const user = draftToUser(draft, { name, email });
  const goals = draftToGoals(user);

  const start = () => {
    useSettings.getState().setWeightUnit(draft.weightUnit);
    useUser.getState().setUser(user);
    useGoals.setState({ goals });
    useSession.getState().completeOnboarding(); // root guard → Home
  };

  return (
    <Screen scroll={false} footer={<Button label="Get Started!" block onPress={start} />}>
      <View className="flex-1 items-center justify-center gap-6 px-2">
        <View className="items-center gap-3">
          <Text variant="h1" className="text-center">
            Let&apos;s Get Started
          </Text>
          <Text tone="muted" className="text-center">
            Let&apos;s get started with your training, where we&apos;ll help you to achieve your fitness goal
          </Text>
        </View>
        <Photo name="start-lifter" className="size-56 rounded-full" />
        <Text variant="h3" className="text-center">
          Sculpt your <Text variant="h3" tone="accent">ideal body</Text>, free your true self, transform your life
        </Text>
        <Text variant="bodySm" tone="muted" className="text-center">
          Your plan: {goals.calories} kcal · {goals.waterMl.toLocaleString("en-US")} ml water · {goals.steps.toLocaleString("en-US")} steps a day
        </Text>
      </View>
    </Screen>
  );
}
