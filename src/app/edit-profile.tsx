import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Button, Chip, Header, Input, Screen, SegmentedControl, Text, useToast } from "@/components/ui";
import { validateName } from "@/features/auth/validation";
import { Avatar, AvatarPicker } from "@/features/profile/avatar";
import { setAvatar } from "@/features/profile/avatar-sync";
import { GOAL_FOCUS_TO_TYPE } from "@/features/onboarding/draft";
import { kgToUnit, unitToKg } from "@/lib/units";
import { useAvatar } from "@/store/avatar";
import { useGoals } from "@/store/goals";
import { useUnits } from "@/store/settings";
import { useUser } from "@/store/user";
import type { ActivityLevel, FitnessLevel, GoalFocus, Sex } from "@/types";

const ACTIVITY: { value: ActivityLevel; label: string }[] = [
  { value: "sedentary", label: "Mostly sitting" },
  { value: "light", label: "Lightly active" },
  { value: "moderate", label: "Active" },
  { value: "active", label: "Very active" },
];
const LEVELS: { value: FitnessLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];
const GOALS: { value: GoalFocus; label: string }[] = [
  { value: "lose", label: "Lose weight" },
  { value: "gain-muscle", label: "Gain muscle" },
  { value: "fitness", label: "Improve fitness" },
  { value: "healthy", label: "Stay healthy" },
];

function ChipRow<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View className="gap-2">
      <Text variant="label">{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {options.map((o) => (
          <Chip key={o.value} label={o.label} selected={value === o.value} onPress={() => onChange(o.value)} />
        ))}
      </ScrollView>
    </View>
  );
}

export default function EditProfile() {
  const router = useRouter();
  const toast = useToast();
  const user = useUser((s) => s.user);
  const { weightUnit } = useUnits();
  const hasPhoto = useAvatar((s) => s.photo !== null || (s.path !== null && !s.pending));

  const [name, setName] = useState(user?.name ?? "");
  const [age, setAge] = useState(String(user?.age ?? ""));
  const [sex, setSex] = useState<Sex>(user?.sex ?? "female");
  const [weight, setWeight] = useState(String(user ? kgToUnit(user.weightKg, weightUnit) : ""));
  const [height, setHeight] = useState(String(user?.heightCm ?? ""));
  const [activity, setActivity] = useState<ActivityLevel>(user?.activity ?? "light");
  const [level, setLevel] = useState<FitnessLevel>(user?.level ?? "beginner");
  const [focus, setFocus] = useState<GoalFocus>(user?.goalFocus ?? "healthy");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  if (!user) return null;

  const save = () => {
    const ageN = Number(age);
    const kg = unitToKg(parseFloat(weight), weightUnit);
    const cm = Number(height);
    const next = {
      name: validateName(name),
      age: ageN >= 14 && ageN <= 90 ? undefined : "Enter an age between 14 and 90",
      weight: kg >= 30 && kg <= 300 ? undefined : "Enter a realistic weight",
      height: cm >= 120 && cm <= 230 ? undefined : "Enter a height between 120 and 230 cm",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    useUser.getState().updateUser({
      name: name.trim(),
      age: ageN,
      sex,
      weightKg: Math.round(kg * 10) / 10,
      heightCm: cm,
      activity,
      level,
      goalFocus: focus,
      goal: GOAL_FOCUS_TO_TYPE[focus],
    });
    const updated = useUser.getState().user;
    if (updated) useGoals.getState().recalculate(updated);
    toast.show({ message: "Profile saved · goals recalculated" });
    router.back();
  };

  return (
    <Screen footer={<Button label="Save changes" block onPress={save} />} className="gap-5">
      <Header title="Edit profile" />
      <AvatarPicker
        hasPhoto={hasPhoto}
        hint="Add a photo"
        onPick={setAvatar}
        onRemove={() => setAvatar(null)}
        preview={<Avatar name={user.name} letter="h1" className="size-24" />}
      />
      <Input label="Name" value={name} onChangeText={setName} error={errors.name} />
      <View className="flex-row gap-3">
        <Input className="flex-1" label="Age" value={age} keyboardType="number-pad" onChangeText={(t) => setAge(t.replace(/\D/g, "").slice(0, 2))} error={errors.age} />
        <Input className="flex-1" label={`Weight (${weightUnit})`} value={weight} keyboardType="decimal-pad" onChangeText={(t) => setWeight(t.replace(/[^0-9.]/g, "").slice(0, 6))} error={errors.weight} />
      </View>
      <Input label="Height (cm)" value={height} keyboardType="number-pad" onChangeText={(t) => setHeight(t.replace(/\D/g, "").slice(0, 3))} error={errors.height} />
      <View className="gap-2">
        <Text variant="label">Sex</Text>
        <SegmentedControl options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} value={sex} onChange={setSex} />
      </View>
      <ChipRow label="Activity" options={ACTIVITY} value={activity} onChange={setActivity} />
      <ChipRow label="Fitness level" options={LEVELS} value={level} onChange={setLevel} />
      <ChipRow label="Goal" options={GOALS} value={focus} onChange={setFocus} />
      <Text variant="bodySm" tone="muted">
        Saving recalculates your daily goals. Fine-tune them afterwards in Goals.
      </Text>
    </Screen>
  );
}
