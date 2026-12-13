import { BicepsFlexed, Dumbbell, Scale, type LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Photo } from "@/components/photo";
import { Button, SegmentedControl, Text, WheelPicker } from "@/components/ui";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import type { FitnessLevel, GoalFocus } from "@/types";

import { useOnboardingDraft, type Draft } from "./draft";
import { feetInches, HEIGHT_UNITS, NumericStep, WEIGHT_UNITS } from "./numeric-step";

/** Props every step receives from the `[step]` route. */
export type StepProps = { onNext: () => void; nextLabel: string };

/* ── 1 · Favorites (photo circles) ─────────────────────────── */

const FAVORITES = [
  { id: "running", label: "Running", image: "cat-cardio" },
  { id: "walking", label: "Walking", image: "fav-walking" },
  { id: "meal-plan", label: "Meal Plan", image: "fav-meal" },
  { id: "cycling", label: "Cycling", image: "fav-cycling" },
  { id: "yoga", label: "Yoga", image: "cat-yoga" },
  { id: "health", label: "Health", image: "cat-stretch" },
];

function FavoritesStep() {
  const { interests, set } = useOnboardingDraft();
  const toggle = (id: string) => {
    haptics.select();
    set({ interests: interests.includes(id) ? interests.filter((i) => i !== id) : [...interests, id] });
  };

  return (
    <View className="flex-row flex-wrap justify-between gap-y-6">
      {FAVORITES.map((f) => {
        const on = interests.includes(f.id);
        return (
          <Pressable
            key={f.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={f.label}
            onPress={() => toggle(f.id)}
            className="w-[46%] items-center gap-2"
          >
            <View className={cn("rounded-full border-[3px] p-1", on ? "border-pink" : "border-transparent")}>
              <Photo name={f.image} className="size-[116px] rounded-full" />
            </View>
            <Text variant="label" className={on ? "text-forest" : "text-muted"}>
              {f.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ── 2 · Age (+ sex, needed for the calorie formula) ───────── */

const AGES = Array.from({ length: 77 }, (_, i) => i + 14);

function AgeStep() {
  const { age, sex, set } = useOnboardingDraft();
  return (
    <View className="gap-6">
      <SegmentedControl
        options={[
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
        ]}
        value={sex}
        onChange={(v) => set({ sex: v })}
      />
      <WheelPicker values={AGES} value={age} onChange={(v) => set({ age: v })} />
    </View>
  );
}

/* ── 3–5 · Numeric ─────────────────────────────────────────── */

function WeightStep({ field, onNext, nextLabel }: StepProps & { field: "weightKg" | "targetWeightKg" }) {
  const d = useOnboardingDraft();
  return (
    <NumericStep
      value={d[field]}
      onChange={(v) => d.set({ [field]: v })}
      units={WEIGHT_UNITS}
      unit={d.weightUnit}
      onUnitChange={(u) => d.set({ weightUnit: u as Draft["weightUnit"] })}
      min={30}
      max={300}
      nextLabel={nextLabel}
      onNext={onNext}
    />
  );
}

function HeightStep({ onNext, nextLabel }: StepProps) {
  const d = useOnboardingDraft();
  return (
    <NumericStep
      value={d.heightCm}
      onChange={(v) => d.set({ heightCm: v })}
      units={HEIGHT_UNITS}
      unit={d.heightUnit}
      onUnitChange={(u) => d.set({ heightUnit: u as Draft["heightUnit"] })}
      min={120}
      max={230}
      hint={(cm) => `≈ ${feetInches(cm)}`}
      nextLabel={nextLabel}
      onNext={onNext}
    />
  );
}

/* ── 6–7 · Big option buttons ──────────────────────────────── */

function OptionButtons<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View className="gap-5 pt-6">
      {options.map((o) => (
        <Button
          key={o.value}
          label={o.label}
          icon={o.icon}
          variant={value === o.value ? "primary" : "secondary"}
          block
          onPress={() => onChange(o.value)}
        />
      ))}
    </View>
  );
}

const LEVELS: { value: FitnessLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

function LevelStep() {
  const { level, set } = useOnboardingDraft();
  return <OptionButtons options={LEVELS} value={level} onChange={(v) => set({ level: v })} />;
}

const GOALS: { value: GoalFocus; label: string; icon: LucideIcon }[] = [
  { value: "lose", label: "Weight Loss", icon: Scale },
  { value: "gain-muscle", label: "Gain Muscles", icon: BicepsFlexed },
  { value: "fitness", label: "Improve Fitness", icon: Dumbbell },
];

function GoalStep() {
  const { goalFocus, set } = useOnboardingDraft();
  return <OptionButtons options={GOALS} value={goalFocus} onChange={(v) => set({ goalFocus: v })} />;
}

/* ── Step registry (7 steps, as designed) ──────────────────── */

export type StepConfig = {
  title: string;
  Component: React.ComponentType<StepProps>;
  /** NumPad steps render their own Next button and fill the screen. */
  fixed?: boolean;
  valid?: (d: Draft) => boolean;
};

export const STEPS: StepConfig[] = [
  { title: "Select Your Favorite", Component: FavoritesStep },
  { title: "How Old Are You?", Component: AgeStep, fixed: true },
  { title: "How Much Do You Weight?", Component: (p) => <WeightStep field="weightKg" {...p} />, fixed: true },
  { title: "What's Your Goal Weight?", Component: (p) => <WeightStep field="targetWeightKg" {...p} />, fixed: true },
  { title: "How Tall Are You?", Component: HeightStep, fixed: true },
  { title: "What's Your Fitness Level?", Component: LevelStep },
  { title: "What's Your Goal?", Component: GoalStep },
];
