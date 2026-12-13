import { View } from "react-native";

import { Screen, Text } from "@/components/ui";

/** Temporary body for tab screens until their own plan step (03, 06, 07/08, 09, 10) is built. */
export function TabPlaceholder({ title, step, children }: { title: string; step: string; children?: React.ReactNode }) {
  return (
    <Screen className="gap-4 pb-32 pt-6">
      <View className="gap-1">
        <Text variant="h1">{title}</Text>
        <Text tone="muted">Coming in step {step}.</Text>
      </View>
      {children}
    </Screen>
  );
}
