import { useRouter } from "expo-router";
import { Info, RotateCcw } from "lucide-react-native";
import { View } from "react-native";

import { Button, Header, Screen, Text, useToast } from "@/components/ui";
import { StepperRow } from "@/features/profile/stepper-row";
import { unitToMl } from "@/lib/units";
import { useGoals } from "@/store/goals";
import { useUnits } from "@/store/settings";
import { useUser } from "@/store/user";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Goals() {
  const router = useRouter();
  const toast = useToast();
  const goals = useGoals((s) => s.goals);
  const setGoals = useGoals((s) => s.setGoals);
  const { volumeUnit, vol } = useUnits();
  if (!goals) return null;

  // Step water by a "nice" amount in the user's unit (250 ml or 8 oz).
  const waterStepMl = unitToMl(volumeUnit === "oz" ? 8 : 250, volumeUnit);

  const macro = (key: "protein" | "carbs" | "fat", delta: number) =>
    setGoals({ macros: { ...goals.macros, [key]: clamp(goals.macros[key] + delta, 10, 600) } });

  const reset = () => {
    const user = useUser.getState().user;
    if (!user) return;
    useGoals.getState().recalculate(user);
    toast.show({ message: "Goals reset to recommended" });
  };

  return (
    <Screen className="gap-4">
      <Header title="Goals" />
      <Text tone="muted">Adjust your daily targets.</Text>
      <View className="gap-3">
        <StepperRow label="Water" display={vol(goals.waterMl)} onDecrease={() => setGoals({ waterMl: clamp(goals.waterMl - waterStepMl, 500, 8000) })} onIncrease={() => setGoals({ waterMl: clamp(goals.waterMl + waterStepMl, 500, 8000) })} />
        <StepperRow label="Calories" display={`${goals.calories} kcal`} onDecrease={() => setGoals({ calories: clamp(goals.calories - 50, 1000, 6000) })} onIncrease={() => setGoals({ calories: clamp(goals.calories + 50, 1000, 6000) })} />
        <StepperRow label="Protein" display={`${goals.macros.protein} g`} onDecrease={() => macro("protein", -5)} onIncrease={() => macro("protein", 5)} />
        <StepperRow label="Carbs" display={`${goals.macros.carbs} g`} onDecrease={() => macro("carbs", -5)} onIncrease={() => macro("carbs", 5)} />
        <StepperRow label="Fat" display={`${goals.macros.fat} g`} onDecrease={() => macro("fat", -5)} onIncrease={() => macro("fat", 5)} />
        <StepperRow label="Steps" display={goals.steps.toLocaleString("en-US")} onDecrease={() => setGoals({ steps: clamp(goals.steps - 500, 1000, 40000) })} onIncrease={() => setGoals({ steps: clamp(goals.steps + 500, 1000, 40000) })} />
        <StepperRow label="Workout" display={`${goals.workoutMinutes} min`} onDecrease={() => setGoals({ workoutMinutes: clamp(goals.workoutMinutes - 5, 5, 240) })} onIncrease={() => setGoals({ workoutMinutes: clamp(goals.workoutMinutes + 5, 5, 240) })} />
      </View>
      <Button label="How are these calculated?" icon={Info} variant="soft" block onPress={() => router.push("/goals-info")} />
      <Button label="Reset to recommended" icon={RotateCcw} variant="secondary" block onPress={reset} />
      <Text variant="bodySm" tone="muted">
        Water goal is shown in {volumeUnit}. It also grows by 500 ml for every hour you train.
      </Text>
    </Screen>
  );
}
