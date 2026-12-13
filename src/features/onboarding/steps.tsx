import {
  Armchair,
  Bike,
  Bell,
  BellOff,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Salad,
  Droplet,
  Sparkles,
  Sprout,
  TrendingDown,
  Trophy,
  Wind,
  Zap,
  Activity as ActivityIcon,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

import { Button, Chip, Icon, SegmentedControl, SelectionCard, Text, WheelPicker } from "@/components/ui";
import { calcMacros } from "@/lib/goals";
import { requestNotificationPermission } from "@/lib/notifications";
import { useSettings } from "@/store/settings";
import type { ActivityLevel, FitnessLevel, GoalFocus } from "@/types";

import {
  calorieTarget,
  draftToUser,
  useOnboardingDraft,
  waterForPlan,
  type Draft,
  type WaterPlan,
} from "./draft";
import {
  feetInches,
  HEIGHT_UNITS,
  NumericStep,
  WEIGHT_UNITS,
} from "./numeric-step";

/* ── 1 · Interests ─────────────────────────────────────────── */

const INTERESTS = [
  { id: "walking", label: "Walking" },
  { id: "running", label: "Running" },
  { id: "cycling", label: "Cycling" },
  { id: "yoga", label: "Yoga" },
  { id: "gym", label: "Gym" },
  { id: "meal-plan", label: "Meal plan" },
  { id: "hydration", label: "Hydration" },
];

function InterestsStep() {
  const { interests, set } = useOnboardingDraft();
  const toggle = (id: string) =>
    set({ interests: interests.includes(id) ? interests.filter((i) => i !== id) : [...interests, id] });

  return (
    <View className="flex-row flex-wrap gap-3">
      {INTERESTS.map((i) => (
        <Chip key={i.id} label={i.label} selected={interests.includes(i.id)} onPress={() => toggle(i.id)} />
      ))}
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
      <WheelPicker values={AGES} value={age} onChange={(v) => set({ age: v })} suffix="years" />
    </View>
  );
}

/* ── 3–5 · Numeric ─────────────────────────────────────────── */

function WeightStep({ field }: { field: "weightKg" | "targetWeightKg" }) {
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
    />
  );
}

function HeightStep() {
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
    />
  );
}

/* ── 6–8 · Option cards ────────────────────────────────────── */

type Option<T extends string> = { value: T; title: string; description: string; icon: LucideIcon };

function Options<T extends string>({ options, value, onChange }: { options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <View className="gap-3">
      {options.map((o) => (
        <SelectionCard
          key={o.value}
          title={o.title}
          description={o.description}
          icon={o.icon}
          selected={value === o.value}
          onPress={() => onChange(o.value)}
        />
      ))}
    </View>
  );
}

const ACTIVITY: Option<ActivityLevel>[] = [
  { value: "sedentary", title: "Mostly sitting", description: "Desk job, little exercise", icon: Armchair },
  { value: "light", title: "Lightly active", description: "Light exercise 1–3 days a week", icon: Footprints },
  { value: "moderate", title: "Active", description: "Exercise 3–5 days a week", icon: Bike },
  { value: "active", title: "Very active", description: "Hard training 6–7 days a week", icon: Flame },
];

function ActivityStep() {
  const { activity, set } = useOnboardingDraft();
  return <Options options={ACTIVITY} value={activity} onChange={(v) => set({ activity: v })} />;
}

const LEVELS: Option<FitnessLevel>[] = [
  { value: "beginner", title: "Beginner", description: "New to working out", icon: Sprout },
  { value: "intermediate", title: "Intermediate", description: "I train regularly", icon: ActivityIcon },
  { value: "advanced", title: "Advanced", description: "I train hard and often", icon: Trophy },
];

function LevelStep() {
  const { level, set } = useOnboardingDraft();
  return <Options options={LEVELS} value={level} onChange={(v) => set({ level: v })} />;
}

const GOALS: Option<GoalFocus>[] = [
  { value: "lose", title: "Lose weight", description: "A small calorie deficit", icon: TrendingDown },
  { value: "gain-muscle", title: "Gain muscle", description: "A small calorie surplus + protein", icon: Dumbbell },
  { value: "fitness", title: "Improve fitness", description: "Move more, feel stronger", icon: HeartPulse },
  { value: "healthy", title: "Stay healthy", description: "Keep a balanced routine", icon: Salad },
];

function GoalStep() {
  const { goalFocus, set } = useOnboardingDraft();
  return <Options options={GOALS} value={goalFocus} onChange={(v) => set({ goalFocus: v })} />;
}

/* ── 9 · Wake & sleep ──────────────────────────────────────── */

const WAKE_HOURS = [4, 5, 6, 7, 8, 9, 10, 11];
const SLEEP_HOURS = [20, 21, 22, 23, 0, 1, 2];

function WakeSleepStep() {
  const { wakeHour, sleepHour, set } = useOnboardingDraft();
  return (
    <View className="flex-row gap-4">
      <View className="flex-1 items-center gap-2">
        <Text variant="label" tone="muted">
          I wake up at
        </Text>
        <WheelPicker values={WAKE_HOURS} value={wakeHour} onChange={(v) => set({ wakeHour: v })} suffix=":00" />
      </View>
      <View className="flex-1 items-center gap-2">
        <Text variant="label" tone="muted">
          I go to sleep at
        </Text>
        <WheelPicker values={SLEEP_HOURS} value={sleepHour} onChange={(v) => set({ sleepHour: v })} suffix=":00" />
      </View>
    </View>
  );
}

/* ── 10 · Water goal ───────────────────────────────────────── */

const WATER_PLANS: { id: WaterPlan; title: string; description: string; icon: LucideIcon }[] = [
  { id: "easy", title: "Easy", description: "A gentle start", icon: Droplet },
  { id: "recommended", title: "Recommended", description: "Based on your weight and activity", icon: Sparkles },
  { id: "active", title: "Active", description: "For busy, sweaty days", icon: Wind },
  { id: "athlete", title: "Athlete", description: "Maximum hydration", icon: Zap },
];

function WaterStep() {
  const d = useOnboardingDraft();
  const user = draftToUser(d, { name: "", email: "" });
  return (
    <View className="gap-3">
      {WATER_PLANS.map((p) => (
        <SelectionCard
          key={p.id}
          title={`${waterForPlan(user, p.id).toLocaleString("en-US")} ml / day`}
          description={`${p.title} · ${p.description}`}
          icon={p.icon}
          selected={d.waterPlan === p.id}
          onPress={() => d.set({ waterPlan: p.id })}
        />
      ))}
    </View>
  );
}

/* ── 11 · Calories & macros ────────────────────────────────── */

const STEP_KCAL = 50;

function CaloriesStep() {
  const d = useOnboardingDraft();
  const user = draftToUser(d, { name: "", email: "" });
  const calories = calorieTarget(user, d.calorieAdjust);
  const macros = calcMacros(calories, user);

  return (
    <View className="gap-8">
      <View className="items-center gap-4 rounded-card border border-line bg-surface p-6">
        <Text variant="caption" tone="muted">
          Daily target
        </Text>
        <View className="flex-row items-center gap-5">
          <Button label="−" variant="secondary" size="md" onPress={() => d.set({ calorieAdjust: d.calorieAdjust - STEP_KCAL })} accessibilityLabel="Decrease calories" />
          <View className="items-center">
            <Text variant="display">{calories}</Text>
            <Text variant="label" tone="muted">
              kcal
            </Text>
          </View>
          <Button label="+" variant="secondary" size="md" onPress={() => d.set({ calorieAdjust: d.calorieAdjust + STEP_KCAL })} accessibilityLabel="Increase calories" />
        </View>
      </View>
      <View className="flex-row gap-3">
        <MacroPill label="Protein" grams={macros.protein} />
        <MacroPill label="Carbs" grams={macros.carbs} />
        <MacroPill label="Fat" grams={macros.fat} />
      </View>
    </View>
  );
}

function MacroPill({ label, grams }: { label: string; grams: number }) {
  return (
    <View className="flex-1 items-center rounded-card bg-food-soft py-4">
      <Text variant="h2">{grams} g</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}

/* ── 12 · Notifications ────────────────────────────────────── */

export function NotificationsActions({ onDone }: { onDone: () => void }) {
  const set = useOnboardingDraft((s) => s.set);
  return (
    <View className="gap-3">
      <Button
        label="Allow notifications"
        icon={Bell}
        block
        onPress={async () => {
          const granted = await requestNotificationPermission();
          set({ notifications: granted });
          if (granted) useSettings.getState().enableDefaultReminders();
          onDone();
        }}
      />
      <Button
        label="Not now"
        icon={BellOff}
        variant="ghost"
        block
        onPress={() => {
          set({ notifications: false });
          onDone();
        }}
      />
    </View>
  );
}

function NotificationsStep() {
  return (
    <View className="items-center gap-4 py-8">
      <View className="size-28 items-center justify-center rounded-full bg-pink-soft">
        <Icon icon={Bell} size={52} color="pink" />
      </View>
      <Text tone="muted" className="px-6 text-center">
        Gentle reminders to drink water, log meals and keep your streak going. You can change this anytime in Settings.
      </Text>
    </View>
  );
}

/* ── Step registry ─────────────────────────────────────────── */

export type StepConfig = {
  title: string;
  subtitle?: string;
  Component: React.ComponentType;
  /** NumPad steps fill the screen instead of scrolling. */
  fixed?: boolean;
  /** Last step renders its own actions. */
  custom?: boolean;
  valid?: (d: Draft) => boolean;
};

export const STEPS: StepConfig[] = [
  { title: "What are you into?", subtitle: "Pick as many as you like — we'll tailor your plan.", Component: InterestsStep },
  { title: "How old are you?", subtitle: "Used to estimate your daily needs.", Component: AgeStep, fixed: true },
  { title: "Your current weight", Component: () => <WeightStep field="weightKg" />, fixed: true, valid: (d) => d.weightKg >= 30 && d.weightKg <= 300 },
  { title: "Your target weight", subtitle: "Where would you like to be?", Component: () => <WeightStep field="targetWeightKg" />, fixed: true, valid: (d) => d.targetWeightKg >= 30 && d.targetWeightKg <= 300 },
  { title: "How tall are you?", Component: HeightStep, fixed: true, valid: (d) => d.heightCm >= 120 && d.heightCm <= 230 },
  { title: "How active are you?", subtitle: "On a typical week.", Component: ActivityStep },
  { title: "Your fitness level", Component: LevelStep },
  { title: "What's your goal?", Component: GoalStep },
  { title: "Your daily rhythm", subtitle: "We'll space your water reminders between wake-up and bedtime.", Component: WakeSleepStep, fixed: true },
  { title: "Daily water goal", subtitle: "We calculated this from your body and activity.", Component: WaterStep },
  { title: "Calories & macros", subtitle: "Adjust the target if it doesn't feel right.", Component: CaloriesStep },
  { title: "Stay on track", subtitle: "Want reminders?", Component: NotificationsStep, custom: true },
];
