import { View } from "react-native";

import { Button, Screen, Text } from "@/components/ui";
import { DEMO_USER } from "@/data/demo-user";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
import { useUser } from "@/store/user";

/** Placeholder — the 12-step flow is built in docs/plan/05. Saves a demo profile and finishes. */
export default function Onboarding() {
  const setUser = useUser((s) => s.setUser);
  const recalculate = useGoals((s) => s.recalculate);
  const completeOnboarding = useSession((s) => s.completeOnboarding);

  const finish = () => {
    setUser(DEMO_USER);
    recalculate(DEMO_USER);
    completeOnboarding();
  };

  return (
    <Screen scroll={false} className="justify-center gap-6">
      <View className="gap-2">
        <Text variant="h1">Onboarding</Text>
        <Text tone="muted">Coming in step 05. For now this saves a demo profile.</Text>
      </View>
      <Button label="Finish (dev)" block onPress={finish} />
    </Screen>
  );
}
