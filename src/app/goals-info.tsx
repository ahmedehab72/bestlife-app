import { View } from "react-native";

import { Card, Header, Screen, Text } from "@/components/ui";
import { useGoals } from "@/store/goals";
import { useUnits } from "@/store/settings";

function Section({ title, result, children }: { title: string; result?: string; children: React.ReactNode }) {
  return (
    <Card className="gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <Text variant="h3">{title}</Text>
        {result ? (
          <Text variant="label" tone="accent">
            {result}
          </Text>
        ) : null}
      </View>
      {children}
    </Card>
  );
}

const Line = ({ children }: { children: React.ReactNode }) => (
  <Text variant="bodySm" tone="muted">
    {children}
  </Text>
);

/** Explains, in plain words, how each daily goal is worked out. */
export default function GoalsInfo() {
  const goals = useGoals((s) => s.goals);
  const { vol } = useUnits();

  return (
    <Screen className="gap-4">
      <Header title="How goals are set" />
      <Text tone="muted">
        Your daily targets come from the details you gave us: sex, age, weight, height, activity level and goal. They are
        estimates to guide you, not medical advice, and you can change any of them in Goals.
      </Text>

      <Section title="Calories" result={goals ? `${goals.calories} kcal` : undefined}>
        <Line>1. We estimate the energy your body burns at rest (BMR) with the Mifflin-St Jeor formula.</Line>
        <Line>2. We multiply it by your activity level, from 1.2 (little movement) up to 1.9 (very active).</Line>
        <Line>3. We adjust for your goal: lose weight −500 kcal, maintain 0, gain +400 kcal.</Line>
        <Line>We never go below 1,500 kcal (men) or 1,200 kcal (women).</Line>
      </Section>

      <Section title="Protein, carbs and fat" result={goals ? `${goals.macros.protein}P · ${goals.macros.carbs}C · ${goals.macros.fat}F` : undefined}>
        <Line>Protein: 1.8 g per kg to lose weight, 2 g to gain, 1.5 g to maintain.</Line>
        <Line>Fat: 28% of your calories. Carbs: whatever calories are left.</Line>
      </Section>

      <Section title="Water" result={goals ? vol(goals.waterMl) : undefined}>
        <Line>35 ml for every kg of body weight, plus an allowance for your activity level (up to 1 L).</Line>
        <Line>On days you train, we add 500 ml for every hour of exercise.</Line>
      </Section>

      <Section title="Steps" result={goals ? goals.steps.toLocaleString("en-US") : undefined}>
        <Line>10,000 steps a day if you want to lose weight, 8,000 for any other goal.</Line>
      </Section>

      <Section title="Training" result={goals ? `${goals.workoutMinutes} min` : undefined}>
        <Line>45 minutes a day to lose weight, 30 minutes for any other goal.</Line>
      </Section>
    </Screen>
  );
}
