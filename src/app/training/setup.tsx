import { useRouter } from "expo-router";
import { CalendarCheck, Dumbbell, Sparkles, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, View } from "react-native";

import { Button, Card, Chip, Header, Input, Screen, SegmentedControl, SelectionCard, Text, Toggle, useToast } from "@/components/ui";
import { GYM_MUSCLES, MUSCLE_LABEL } from "@/data/gym-days";
import { createPlan } from "@/features/train/plan-builder";
import { rangeLabel } from "@/features/train/use-training";
import { haptics } from "@/lib/haptics";
import { requestPlannerReminderPermission, supportsLocalReminders } from "@/lib/notifications";
import { defaultSplit, PLAN_WEEKS, sessionMinutes } from "@/lib/training";
import { useTraining } from "@/store/training";
import { useUser } from "@/store/user";
import type { FitnessLevel, MuscleGroup, TrainingPlan } from "@/types";

/** Saturday first, the way the week starts for our users. */
const WEEK = [6, 0, 1, 2, 3, 4, 5];
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MINUTES = [30, 45, 60, 75];

/** Builds a month of gym workouts: with the AI coach, or by choosing each day's muscles. Nothing is saved until "Start this plan". */
export default function TrainingSetup() {
  const router = useRouter();
  const toast = useToast();
  const userLevel = useUser((s) => s.user?.level ?? "beginner");
  const hasPlan = useTraining((s) => !!s.plan);

  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [weekdays, setWeekdays] = useState<number[]>([6, 1, 3]);
  const [minutes, setMinutes] = useState(60);
  const [level, setLevel] = useState<FitnessLevel>(userLevel);
  const [avoid, setAvoid] = useState<MuscleGroup[]>([]);
  const [notes, setNotes] = useState("");
  const [hour, setHour] = useState("18");
  const [minute, setMinute] = useState("00");
  const [reminder, setReminder] = useState(supportsLocalReminders);
  const [picks, setPicks] = useState<Record<number, MuscleGroup[]>>({});
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<TrainingPlan | null>(null);

  const ordered = WEEK.filter((d) => weekdays.includes(d));
  const suggested = defaultSplit(ordered.length);
  const musclesFor = (day: number) => picks[day] ?? suggested[ordered.indexOf(day)] ?? [];
  const validTime = hour !== "" && minute !== "" && Number(hour) < 24 && Number(minute) < 60;
  const ready =
    ordered.length > 0 && validTime && (mode === "ai" ? avoid.length < GYM_MUSCLES.length : ordered.every((d) => musclesFor(d).length > 0));

  const toggleDay = (d: number) => {
    if (!weekdays.includes(d) && weekdays.length === 6) {
      toast.show({ message: "Keep at least one rest day" });
      return;
    }
    setWeekdays((list) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d]));
  };
  const toggleMuscle = (day: number, m: MuscleGroup) => {
    const now = musclesFor(day);
    if (!now.includes(m) && now.length === 3) {
      toast.show({ message: "Up to 3 muscles a day" });
      return;
    }
    setPicks((p) => ({ ...p, [day]: now.includes(m) ? now.filter((x) => x !== m) : [...now, m] }));
  };

  const build = async () => {
    setBusy(true);
    // The plan starts today, so the first training day may be in the middle of the week: keep each day's own muscles.
    const today = new Date().getDay();
    const fromToday = [...ordered].sort((a, b) => ((a - today + 7) % 7) - ((b - today + 7) % 7));
    const plan = await createPlan(
      {
        weekdays: fromToday,
        minutes,
        level,
        avoid,
        notes: notes.trim(),
        reminder,
        time: `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`,
        ...(mode === "manual" ? { split: fromToday.map(musclesFor) } : {}),
      },
      mode === "ai",
    );
    setBusy(false);
    setDraft(plan);
    if (mode === "ai" && plan.source !== "ai") toast.show({ message: "The AI coach isn't available now, so we used our ready-made plan" });
  };

  const accept = async () => {
    if (!draft) return;
    setBusy(true);
    const allowed = draft.reminder ? (await requestPlannerReminderPermission().catch(() => ({ allowed: false }))).allowed : false;
    useTraining.getState().setPlan({ ...draft, reminder: allowed });
    haptics.success();
    toast.show({ message: "Your plan is in the weekly planner" });
    router.replace("/training");
  };

  if (draft) {
    const week = draft.sessions.slice(0, draft.weekdays.length);
    return (
      <Screen
        className="gap-5"
        footer={
          <View className="gap-2">
            <Button label="Start this plan" icon={CalendarCheck} block loading={busy} onPress={() => void accept()} />
            <Button label="Change my answers" variant="ghost" size="md" block disabled={busy} onPress={() => setDraft(null)} />
          </View>
        }
      >
        <Header title="Your plan" onBack={() => setDraft(null)} />
        <Card tone="dark" className="gap-2 p-5">
          <Text variant="caption" className="text-pink-soft">
            {PLAN_WEEKS} weeks · {draft.weekdays.length} {draft.weekdays.length === 1 ? "day" : "days"} a week
          </Text>
          <Text variant="h2" tone="inverse">
            {draft.source === "ai" ? "Made for you by the AI coach" : draft.source === "manual" ? "Your own split" : "Balanced gym plan"}
          </Text>
          <Text variant="bodySm" className="text-surface/80">
            {draft.note || "Weights go up when you're ready, missed days move by themselves, and week 4 is lighter so you recover."}
          </Text>
        </Card>
        {week.map((s) => (
          <Card key={s.id} className="gap-3">
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <Text variant="caption" tone="accent">
                  {DAY[new Date(`${s.date}T12:00:00`).getDay()]}
                </Text>
                <Text variant="h3">{s.title}</Text>
              </View>
              <Text variant="bodySm" tone="muted">
                {sessionMinutes(s.moves)} min
              </Text>
            </View>
            {s.moves.map((m) => (
              <View key={m.moveId} className="flex-row items-center justify-between gap-3 border-t border-line pt-2">
                <View className="flex-1">
                  <Text variant="label">{m.name}</Text>
                  <Text variant="bodySm" tone="muted">
                    {m.focus}
                  </Text>
                </View>
                <Text variant="label">{rangeLabel(m)}</Text>
              </View>
            ))}
          </Card>
        ))}
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} className="bg-background" behavior="padding">
      <Screen
        className="gap-6"
        footer={
          <Button
            label={mode === "ai" ? "Build my plan" : "Preview my plan"}
            icon={mode === "ai" ? Sparkles : Dumbbell}
            block
            loading={busy}
            disabled={!ready}
            onPress={() => void build()}
          />
        }
      >
        <Header title="Gym plan" />
        {hasPlan ? (
          <Text variant="bodySm" tone="muted">
            Starting a new plan replaces the current one. Your finished workouts stay.
          </Text>
        ) : null}

        <View className="gap-3">
          <SelectionCard title="AI coach" description="Picks exercises for your goal and level" icon={Sparkles} selected={mode === "ai"} onPress={() => setMode("ai")} />
          <SelectionCard title="I'll choose" description="Set the muscles for each day yourself" icon={SlidersHorizontal} selected={mode === "manual"} onPress={() => setMode("manual")} />
        </View>

        <View className="gap-3">
          <Text variant="h3">Which days can you train?</Text>
          <View className="flex-row flex-wrap gap-2">
            {WEEK.map((d) => (
              <Chip key={d} label={DAY[d]} selected={weekdays.includes(d)} onPress={() => toggleDay(d)} />
            ))}
          </View>
        </View>

        {mode === "manual"
          ? ordered.map((d) => (
              <View key={d} className="gap-2">
                <Text variant="label">{DAY[d]}</Text>
                <View className="flex-row flex-wrap gap-2">
                  {GYM_MUSCLES.map((m) => (
                    <Chip key={m} label={MUSCLE_LABEL[m]} selected={musclesFor(d).includes(m)} onPress={() => toggleMuscle(d, m)} />
                  ))}
                </View>
              </View>
            ))
          : null}

        <View className="gap-3">
          <Text variant="h3">How long is a session?</Text>
          <SegmentedControl options={MINUTES.map((m) => ({ value: String(m), label: `${m} min` }))} value={String(minutes)} onChange={(v) => setMinutes(Number(v))} />
        </View>

        {mode === "ai" ? (
          <View className="gap-3">
            <Text variant="h3">Any injury? We&apos;ll skip it</Text>
            <View className="flex-row flex-wrap gap-2">
              {GYM_MUSCLES.map((m) => (
                <Chip
                  key={m}
                  label={MUSCLE_LABEL[m]}
                  selected={avoid.includes(m)}
                  onPress={() => setAvoid((a) => (a.includes(m) ? a.filter((x) => x !== m) : [...a, m]))}
                />
              ))}
            </View>
            {avoid.length ? (
              <Text variant="bodySm" tone="muted">
                If something hurts, check with a doctor before training.
              </Text>
            ) : null}
            <Input label="Anything else? (optional)" placeholder="e.g. more shoulders, no squats" value={notes} maxLength={300} onChangeText={setNotes} />
          </View>
        ) : (
          <View className="gap-3">
            <Text variant="h3">Your level</Text>
            <SegmentedControl<FitnessLevel>
              options={[
                { value: "beginner", label: "Beginner" },
                { value: "intermediate", label: "Medium" },
                { value: "advanced", label: "Advanced" },
              ]}
              value={level}
              onChange={setLevel}
            />
          </View>
        )}

        <View className="gap-3">
          <Text variant="h3">Training time</Text>
          <View className="flex-row gap-3">
            <Input className="flex-1" label="Hour (0–23)" keyboardType="number-pad" value={hour} onChangeText={(t) => setHour(t.replace(/\D/g, "").slice(0, 2))} />
            <Input className="flex-1" label="Minute (0–59)" keyboardType="number-pad" value={minute} onChangeText={(t) => setMinute(t.replace(/\D/g, "").slice(0, 2))} />
          </View>
          {supportsLocalReminders ? <Toggle label="Remind me on training days" checked={reminder} onChange={setReminder} /> : null}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
