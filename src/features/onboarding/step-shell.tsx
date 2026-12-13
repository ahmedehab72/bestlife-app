import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { Button, Header, Screen, Text } from "@/components/ui";

export const TOTAL_STEPS = 7;

type Props = {
  step: number;
  title: string;
  /** Hide the default "Next Step" footer (the step renders its own button). */
  noFooter?: boolean;
  scroll?: boolean;
  disabled?: boolean;
  onNext: () => void;
  children: React.ReactNode;
};

/** "Step 1 Of 7" · back · Skip · title · content · Next Step (as in the HealthSync design). */
export function StepShell({ step, title, noFooter, scroll = true, disabled, onNext, children }: Props) {
  const router = useRouter();
  const last = step >= TOTAL_STEPS;

  return (
    <Screen
      scroll={scroll}
      footer={
        noFooter ? undefined : <Button label={last ? "Finish Steps" : "Next Step"} block disabled={disabled} onPress={onNext} />
      }
    >
      <Header
        onBack={() => router.back()}
        right={
          <Pressable accessibilityRole="button" onPress={onNext} hitSlop={10}>
            <Text variant="label" tone="accent">
              Skip
            </Text>
          </Pressable>
        }
      />
      <View className="mb-6 gap-1">
        <Text variant="bodySm">
          Step <Text variant="bodySm" tone="accent">{step}</Text> Of {TOTAL_STEPS}
        </Text>
        <Text variant="h1">{title}</Text>
      </View>
      {children}
    </Screen>
  );
}
