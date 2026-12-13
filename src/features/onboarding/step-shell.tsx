import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button, Header, ProgressBar, Screen, Text } from "@/components/ui";

export const TOTAL_STEPS = 12;

type Props = {
  step: number;
  title: string;
  subtitle?: string;
  /** Disables Continue (invalid input). */
  disabled?: boolean;
  /** Hide the Skip link and default footer (the step renders its own actions). */
  custom?: boolean;
  scroll?: boolean;
  onNext: () => void;
  children: React.ReactNode;
};

/** Progress (x/12) + back + Skip + Continue around every onboarding step. */
export function StepShell({ step, title, subtitle, disabled, custom, scroll = true, onNext, children }: Props) {
  const router = useRouter();

  return (
    <Screen
      scroll={scroll}
      footer={custom ? undefined : <Button label="Continue" block disabled={disabled} onPress={onNext} />}
    >
      <Header
        onBack={() => router.back()}
        right={
          custom ? null : <Button label="Skip" variant="ghost" size="sm" onPress={onNext} />
        }
      />
      <View className="gap-2 pb-4">
        <Text variant="caption" tone="muted">
          Step {step} of {TOTAL_STEPS}
        </Text>
        <ProgressBar progress={step / TOTAL_STEPS} />
      </View>
      <View className="mb-6 mt-2 gap-2">
        <Text variant="h1">{title}</Text>
        {subtitle ? <Text tone="muted">{subtitle}</Text> : null}
      </View>
      {children}
    </Screen>
  );
}
