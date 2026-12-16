import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";

import { BottomSheet, Button, Chip, Input, Text, Toggle, useToast } from "@/components/ui";
import { defaultMealType, fitsMeal, mealLabel, MEAL_TYPES } from "@/features/food/meal-types";
import { useExercises } from "@/lib/catalog";
import { formatShortDate, toDateKey } from "@/lib/date";
import { requestPlannerReminderPermission, supportsLocalReminders } from "@/lib/notifications";
import { useMyFood } from "@/store/my-food";
import { usePrefs, type CalendarEntry } from "@/store/prefs";

import type { PlannerEntry } from "./entries";

const KINDS = [
  { value: "meal", label: "Meal" },
  { value: "workout", label: "Workout" },
  { value: "activity", label: "Activity" },
] as const;
const clockPart = (value: string) => value.replace(/\D/g, "").slice(0, 2);

export function CalendarEditor({ date, time, entry, onClose }: {
  date: string;
  time: string;
  entry?: PlannerEntry;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const exercises = useExercises();
  const myFoods = useMyFood((state) => state.foods);
  const myMeals = useMyFood((state) => state.meals);
  const favorites = usePrefs((state) => state.favoriteExercises);
  const scheduledWorkouts = usePrefs((state) => state.schedule);
  const { height } = useWindowDimensions();
  const [kind, setKind] = useState<CalendarEntry["kind"]>(entry?.kind ?? "meal");
  const [title, setTitle] = useState(entry?.title ?? "");
  const [mealType, setMealType] = useState(entry?.mealType ?? defaultMealType(new Date(`${date}T${time}:00`)));
  const [exerciseId, setExerciseId] = useState(entry?.exerciseId);
  const [mealChoice, setMealChoice] = useState(entry?.savedMealId ? { kind: "savedMeal", id: entry.savedMealId } :
    entry?.foodId ? { kind: "food", id: entry.foodId } : null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hour, setHour] = useState(time.slice(0, 2));
  const [minute, setMinute] = useState(time.slice(3, 5));
  const [reminder, setReminder] = useState(entry?.reminder ?? true);
  const [completed, setCompleted] = useState(entry?.completed ?? false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(Date.now);

  const validTime = hour.length > 0 && minute.length > 0 && Number(hour) < 24 && Number(minute) < 60;
  const selectedTime = `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
  const scheduledAt = new Date(`${date}T${selectedTime}:00`).getTime();
  const future = scheduledAt > openedAt;
  const reminderApplies = future && validTime && !completed;
  const preferredWorkouts = new Set([...favorites, ...scheduledWorkouts.map((workout) => workout.exerciseId)]);
  const search = query.trim().toLowerCase();
  const options = kind === "meal" ? [
    ...myMeals.filter((meal) => meal.type === mealType).map((meal) => ({ kind: "savedMeal", id: meal.id, name: meal.name, detail: `Saved ${mealLabel(mealType).toLowerCase()}` })),
    ...myFoods.filter((food) => fitsMeal(food, mealType)).map((food) => ({ kind: "food", id: food.id, name: food.name, detail: "My food" })),
  ] : [...exercises]
    .sort((a, b) => Number(preferredWorkouts.has(b.id)) - Number(preferredWorkouts.has(a.id)))
    .map((exercise) => ({ kind: "workout", id: exercise.id, name: exercise.name, detail: preferredWorkouts.has(exercise.id) ? "My workouts" : undefined }));
  const matches = options.filter((option) => option.name.toLowerCase().includes(search));

  const changeKind = (next: CalendarEntry["kind"]) => {
    if (kind === next) return;
    setKind(next);
    setTitle("");
    setMealChoice(null);
    setExerciseId(undefined);
    setPickerOpen(false);
    setQuery("");
  };

  const save = async () => {
    if (!validTime || saving || (kind !== "meal" && !title.trim())) return;
    setSaving(true);
    let allowed = true;
    let exact = true;
    const wantsReminder = reminder && reminderApplies && supportsLocalReminders && scheduledAt > Date.now();
    if (wantsReminder) {
      ({ allowed, exact } = await requestPlannerReminderPermission().catch(() => ({ allowed: false, exact: false })));
    }
    const prefs = usePrefs.getState();
    const changes = { date, time: selectedTime, reminder, completed };
    if (entry?.scheduledWorkout) {
      prefs.updateScheduled(entry.id, changes);
    } else {
      prefs.saveCalendarEntry({
        ...changes,
        id: entry?.id,
        kind,
        title: title.trim() || mealLabel(mealType),
        mealType: kind === "meal" ? mealType : undefined,
        savedMealId: kind === "meal" && mealChoice?.kind === "savedMeal" ? mealChoice.id : undefined,
        foodId: kind === "meal" && mealChoice?.kind === "food" ? mealChoice.id : undefined,
        exerciseId: kind === "workout" ? exerciseId : undefined,
      });
    }
    onClose();
    toast.show({
      message: wantsReminder && !allowed
        ? "Saved. The reminder will only show on the Notifications page."
        : wantsReminder && !exact
          ? "Saved. Android may deliver this reminder after the selected time."
          : entry ? "Changes saved" : "Added to your planner",
    });
  };

  const remove = () => {
    if (!entry) return;
    const prefs = usePrefs.getState();
    if (entry.scheduledWorkout) prefs.removeScheduled(entry.id);
    else prefs.removeCalendarEntry(entry.id);
    onClose();
    toast.show({ message: "Removed from your planner" });
  };

  return (
    <BottomSheet visible avoidKeyboard onClose={() => { if (!saving) onClose(); }} title={entry ? "Edit plan" : "Add to your day"}>
      <ScrollView style={{ maxHeight: height * 0.6 }} keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 pb-2">
        <Text variant="label" tone="muted">{formatShortDate(date)}</Text>
        {entry?.scheduledWorkout ? <Text variant="h3">{entry.title}</Text> : (
          <>
            <View className="flex-row flex-wrap gap-2">
              {KINDS.map((option) => <Chip key={option.value} label={option.label} selected={kind === option.value} onPress={() => changeKind(option.value)} />)}
            </View>
            {kind === "meal" ? (
              <View className="flex-row flex-wrap gap-2">
                {MEAL_TYPES.map((option) => <Chip key={option.id} label={option.label} selected={mealType === option.id} onPress={() => {
                  if (mealType === option.id) return;
                  setMealType(option.id);
                  const chosenFood = mealChoice?.kind === "food" ? myFoods.find((food) => food.id === mealChoice.id) : undefined;
                  if (mealChoice?.kind === "savedMeal" || (chosenFood && !fitsMeal(chosenFood, option.id))) {
                    setMealChoice(null);
                    setTitle("");
                  }
                }} />)}
              </View>
            ) : null}
            {kind !== "activity" ? (
              <View className="gap-2">
                <Text variant="label">{kind === "meal" ? "What will you eat?" : "Workout"}</Text>
                <Button label={pickerOpen ? "Close choices" : title || (kind === "meal" ? "Choose from my food" : "Choose a workout")} variant="secondary" size="md" onPress={() => {
                  setPickerOpen(!pickerOpen);
                  setQuery("");
                }} />
                {pickerOpen ? (
                  <>
                    <Input placeholder={kind === "meal" ? "Search my meals and foods" : "Search workouts"} value={query} onChangeText={setQuery} />
                    {matches.length === 0 ? (
                      <Text variant="bodySm" tone="muted">
                        {search ? "No matches found." : kind === "meal" ? "Save a meal or create a food in Food to find it here." : "No workouts available."}
                      </Text>
                    ) : matches.map((option) => (
                      <Pressable
                        key={`${option.kind}:${option.id}`}
                        accessibilityRole="button"
                        accessibilityState={{ selected: option.id === (exerciseId ?? mealChoice?.id) }}
                        className="min-h-11 justify-center rounded-control border border-line bg-surface px-4 py-2 active:bg-sage-soft"
                        onPress={() => {
                          setTitle(option.name);
                          if (option.kind === "workout") setExerciseId(option.id);
                          else setMealChoice({ kind: option.kind, id: option.id });
                          setPickerOpen(false);
                        }}
                      >
                        <Text variant="label">{option.name}</Text>
                        {option.detail ? <Text variant="bodySm" tone="muted">{option.detail}</Text> : null}
                      </Pressable>
                    ))}
                  </>
                ) : null}
              </View>
            ) : null}
            {!pickerOpen && !mealChoice && !exerciseId ? (
              <Input
                label={kind === "activity" ? "Name" : "Or enter a name"}
                placeholder={kind === "meal" ? "e.g. Chicken and rice" : kind === "workout" ? "e.g. Leg day" : "e.g. Evening walk"}
                value={title}
                maxLength={120}
                onChangeText={(value) => {
                  setTitle(value);
                  setExerciseId(undefined);
                  setMealChoice(null);
                }}
              />
            ) : null}
          </>
        )}
        <View className="flex-row gap-3">
          <Input className="flex-1" label="Hour (0–23)" keyboardType="number-pad" value={hour} onChangeText={(value) => setHour(clockPart(value))} />
          <Input className="flex-1" label="Minute (0–59)" keyboardType="number-pad" value={minute} onChangeText={(value) => setMinute(clockPart(value))} />
        </View>
        {entry ? <Toggle label="Mark as done" checked={completed} onChange={setCompleted} /> : null}
        {reminderApplies ? <Toggle label="Remind me at this time" checked={reminder} onChange={setReminder} /> : null}
        <Button label={entry ? "Save changes" : "Add to planner"} block loading={saving} disabled={!validTime || (kind !== "meal" && !title.trim())} onPress={() => void save()} />
        {entry?.exerciseId ? (
          <Button label="Open workout" variant="secondary" disabled={saving} onPress={() => {
            onClose();
            router.push({ pathname: "/workout/[id]", params: { id: entry.exerciseId! } });
          }} />
        ) : null}
        {entry?.mealType && date === toDateKey() ? (
          <Button label="Log food eaten" variant="secondary" disabled={saving} onPress={() => {
            onClose();
            if (entry.foodId) router.push({ pathname: "/food/[id]", params: { id: entry.foodId, meal: entry.mealType } });
            else router.push({ pathname: "/add-food", params: { meal: entry.mealType } });
          }} />
        ) : null}
        {entry ? (
          <Button label={confirmDelete ? "Confirm removal" : "Remove from planner"} variant="ghost" disabled={saving} onPress={() => {
            if (confirmDelete) remove();
            else setConfirmDelete(true);
          }} />
        ) : null}
      </ScrollView>
    </BottomSheet>
  );
}
