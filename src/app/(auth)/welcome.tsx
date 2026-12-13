import { View } from "react-native";

import { Button, Logo, Screen, Text } from "@/components/ui";
import { useSession } from "@/store/session";

/** Placeholder — the real Auth screens are built in docs/plan/04. */
export default function Welcome() {
  const signIn = useSession((s) => s.signIn);

  return (
    <Screen scroll={false} className="items-center justify-center gap-6">
      <Logo />
      <View className="items-center gap-2">
        <Text variant="h1">BestLife</Text>
        <Text tone="muted">Auth screens coming in step 04.</Text>
      </View>
      <Button label="Continue (dev)" block onPress={signIn} />
    </Screen>
  );
}
