import { useLocalSearchParams } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { SwipeRow } from "@/components/swipe-row";
import { Button, Chip, EmptyState, Header, ListRow, Screen, Text, Toggle, useToast, WheelPicker } from "@/components/ui";
import { EXERCISES, getExercise } from "@/data/exercises";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { usePrefs } from "@/store/prefs";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

const pad = (n: number) => String(n).padStart(2, "0");

export default function Schedule() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId?: string }>();
  const toast = useToast();
  const schedule = usePrefs((s) => s.schedule);
  const addScheduled = usePrefs((s) => s.addScheduled);
  const removeScheduled = usePrefs((s) => s.removeScheduled);

  const [selected, setSelected] = useState(exerciseId && getExercise(exerciseId) ? exerciseId : EXERCISES[0].id);
  const [weekday, setWeekday] = useState((new Date().getDay() + 1) % 7);
  const [hour, setHour] = useState(18);
  const [minute, setMinute] = useState(0);
  const [reminder, setReminder] = useState(true);

  const add = () => {
    addScheduled({ exerciseId: selected, weekday, time: `${pad(hour)}:${pad(minute)}`, reminder });
    toast.show({ message: `Scheduled for ${DAY_NAMES[weekday]} at ${pad(hour)}:${pad(minute)}` });
  };

  const sorted = [...schedule].sort((a, b) => a.weekday - b.weekday || a.time.localeCompare(b.time));

  return (
    <Screen className="gap-6">
      <Header title="Schedule" />

      <View className="gap-3">
        <Text variant="h3">Workout</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          {EXERCISES.map((e) => (
            <Chip key={e.id} label={e.name} selected={selected === e.id} onPress={() => setSelected(e.id)} />
          ))}
        </ScrollView>
      </View>

      <View className="gap-3">
        <Text variant="h3">Day</Text>
        <View className="flex-row justify-between">
          {DAYS.map((d, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={DAY_NAMES[i]}
              accessibilityState={{ selected: weekday === i }}
              onPress={() => {
                haptics.select();
                setWeekday(i);
              }}
              className={cn(
                "size-11 items-center justify-center rounded-full border",
                weekday === i ? "border-pink bg-pink" : "border-line bg-surface",
              )}
            >
              <Text variant="label">{d}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-3">
        <Text variant="h3">Time</Text>
        <View className="flex-row gap-4">
          <View className="flex-1">
            <WheelPicker values={HOURS} value={hour} onChange={setHour} suffix="h" />
          </View>
          <View className="flex-1">
            <WheelPicker values={MINUTES} value={minute} onChange={setMinute} suffix="min" />
          </View>
        </View>
      </View>

      <Toggle checked={reminder} onChange={setReminder} label="Remind me" />
      <Button label="Add to schedule" icon={CalendarDays} block onPress={add} />

      <View className="gap-3">
        <Text variant="h3">Your schedule</Text>
        {sorted.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Nothing scheduled" description="Pick a day and time above." className="py-4" />
        ) : (
          sorted.map((s) => (
            <SwipeRow key={s.id} onDelete={() => removeScheduled(s.id)}>
              <ListRow
                icon={CalendarDays}
                iconTone="pink"
                title={getExercise(s.exerciseId)?.name ?? "Workout"}
                subtitle={`${DAY_NAMES[s.weekday]}${s.reminder ? " · reminder on" : ""}`}
                value={s.time}
              />
            </SwipeRow>
          ))
        )}
      </View>
    </Screen>
  );
}
