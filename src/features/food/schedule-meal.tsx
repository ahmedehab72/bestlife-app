import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";

import { BottomSheet, Button, Chip, Input, Text, Toggle, useToast } from "@/components/ui";
import { uid } from "@/lib/date";
import { scheduleDates, SCHEDULE_DAYS } from "@/lib/meal-schedule";
import { requestPlannerReminderPermission, supportsLocalReminders } from "@/lib/notifications";
import { usePrefs } from "@/store/prefs";
import type { MyMeal } from "@/store/my-food";

import { mealLabel, usualMealTime } from "./meal-types";

/** Saturday first, the way the week starts for our users. */
const WEEK = [
  { day: 6, label: "Sat" },
  { day: 0, label: "Sun" },
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const clockPart = (value: string) => value.replace(/\D/g, "").slice(0, 2);

/** Puts a saved meal on My Planner: every day or the chosen days, at a time, for the next two weeks. */
export function ScheduleMealSheet({ meal, onClose }: { meal: MyMeal; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { height } = useWindowDimensions();
  const usual = usualMealTime(meal.type);
  const [days, setDays] = useState<number[]>(ALL_DAYS);
  const [hour, setHour] = useState(usual.slice(0, 2));
  const [minute, setMinute] = useState(usual.slice(3, 5));
  const [reminder, setReminder] = useState(true);
  const [saving, setSaving] = useState(false);

  const validTime = hour.length > 0 && minute.length > 0 && Number(hour) < 24 && Number(minute) < 60;
  const time = `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
  const dates = useMemo(() => (validTime ? scheduleDates(days, time) : []), [validTime, days, time]);

  const toggleDay = (day: number) => setDays((cur) => (cur.includes(day) ? cur.filter((d) => d !== day) : [...cur, day]));

  const save = async () => {
    if (saving || dates.length === 0) return;
    setSaving(true);
    if (reminder && supportsLocalReminders) await requestPlannerReminderPermission().catch(() => {});
    const planned = usePrefs.getState().calendar;
    // The same meal at the same time on the same day is only added once.
    const fresh = dates.filter((date) => !planned.some((e) => e.savedMealId === meal.id && e.date === date && e.time === time));
    usePrefs.setState((s) => ({
      calendar: [
        ...s.calendar,
        ...fresh.map((date) => ({ id: uid(), kind: "meal" as const, title: meal.name, date, time, reminder, completed: false, mealType: meal.type, savedMealId: meal.id })),
      ],
    }));
    onClose();
    toast.show({
      message: fresh.length ? `${meal.name} added to My Planner (${fresh.length})` : "Already in My Planner at this time",
      actionLabel: "View",
      onAction: () => router.push("/planner"),
    });
  };

  return (
    <BottomSheet visible avoidKeyboard onClose={() => { if (!saving) onClose(); }} title="Add to My Planner">
      <ScrollView style={{ maxHeight: height * 0.65 }} keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 pb-2">
        <View className="gap-1">
          <Text variant="h3">{meal.name}</Text>
          <Text variant="bodySm" tone="muted">
            {mealLabel(meal.type)}
          </Text>
        </View>

        <View className="gap-2">
          <Text variant="label">Which days?</Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip label="Every day" selected={days.length === 7} onPress={() => setDays(days.length === 7 ? [] : ALL_DAYS)} />
            {WEEK.map((w) => (
              <Chip key={w.day} label={w.label} selected={days.includes(w.day)} onPress={() => toggleDay(w.day)} />
            ))}
          </View>
        </View>

        <View className="flex-row gap-3">
          <Input className="flex-1" label="Hour (0–23)" keyboardType="number-pad" value={hour} onChangeText={(v) => setHour(clockPart(v))} />
          <Input className="flex-1" label="Minute (0–59)" keyboardType="number-pad" value={minute} onChangeText={(v) => setMinute(clockPart(v))} />
        </View>

        <Toggle label="Remind me at this time" checked={reminder} onChange={setReminder} />

        <Text variant="bodySm" tone="muted">
          {dates.length === 0
            ? days.length === 0
              ? "Choose at least one day."
              : "Check the time."
            : `Added to your planner on ${dates.length} ${dates.length === 1 ? "day" : "days"} in the next ${SCHEDULE_DAYS} days.`}
        </Text>

        <Button label="Add to My Planner" block loading={saving} disabled={dates.length === 0} onPress={() => void save()} />
      </ScrollView>
    </BottomSheet>
  );
}
