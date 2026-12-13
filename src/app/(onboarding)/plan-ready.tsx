import { Droplet, Dumbbell, Footprints, Utensils } from "lucide-react-native";
import { View } from "react-native";

import { Button, Card, ListRow, Screen, Text } from "@/components/ui";
import { usePendingSignup } from "@/features/auth/pending-signup";
import { draftToGoals, draftToUser, useOnboardingDraft } from "@/features/onboarding/draft";
import { useGoals } from "@/store/goals";
import { useSettings } from "@/store/settings";
import { useSession } from "@/store/session";
import { useUser } from "@/store/user";

export default function PlanReady() {
  const draft = useOnboardingDraft();
  const { name, email } = usePendingSignup();

  const user = draftToUser(draft, { name, email });
  const goals = draftToGoals(user, draft);

  const start = () => {
    useSettings.getState().setWeightUnit(draft.weightUnit);
    useUser.getState().setUser(user);
    useGoals.setState({ goals });
    useSession.getState().completeOnboarding(); // root guard → Today
  };

  return (
    <Screen footer={<Button label="Start" block onPress={start} />}>
      <View className="gap-2 pb-6 pt-10">
        <Text variant="caption" className="text-pink">
          All set
        </Text>
        <Text variant="h1">Your plan is ready</Text>
        <Text tone="muted">Here are your daily goals. You can change them any time.</Text>
      </View>
      <Card tone="dark" className="mb-4 items-center gap-1 p-6">
        <Text variant="display" tone="inverse">
          {goals.calories}
        </Text>
        <Text variant="label" className="text-surface/70">
          kcal · {goals.macros.protein}P · {goals.macros.carbs}C · {goals.macros.fat}F
        </Text>
      </Card>
      <View className="gap-2">
        <ListRow icon={Utensils} iconTone="food" title="Calories" value={`${goals.calories} kcal`} />
        <ListRow icon={Droplet} iconTone="water" title="Water" value={`${goals.waterMl.toLocaleString("en-US")} ml`} />
        <ListRow icon={Footprints} iconTone="sage" title="Steps" value={goals.steps.toLocaleString("en-US")} />
        <ListRow icon={Dumbbell} iconTone="pink" title="Workout" value={`${goals.workoutMinutes} min`} />
      </View>
    </Screen>
  );
}
