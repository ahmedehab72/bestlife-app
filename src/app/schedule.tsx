import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Photo } from "@/components/photo";
import { SwipeRow } from "@/components/swipe-row";
import { Button, Icon, ListRow, Text, Toggle, useToast, WheelPicker } from "@/components/ui";
import { exerciseImage } from "@/data/exercises";
import { useExerciseLookup } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { toDateKey } from "@/lib/date";
import { haptics } from "@/lib/haptics";
import { usePrefs } from "@/store/prefs";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];
const pad = (n: number) => String(n).padStart(2, "0");

/** Schedule the picked exercises: month + day strip, time wheels, reminder toggle. */
export default function Schedule() {
  const router = useRouter();
  const toast = useToast();
  const { ids, exerciseId } = useLocalSearchParams<{ ids?: string; exerciseId?: string }>();
  const getExercise = useExerciseLookup();
  const schedule = usePrefs((s) => s.schedule);
  const addScheduled = usePrefs((s) => s.addScheduled);
  const removeScheduled = usePrefs((s) => s.removeScheduled);

  const picked = useMemo(
    () => (ids ?? exerciseId ?? "").split(",").filter((id) => !!getExercise(id)),
    [ids, exerciseId, getExercise],
  );

  const [selected, setSelected] = useState(() => new Date());
  const [hour, setHour] = useState(18);
  const [minute, setMinute] = useState(0);
  const [reminder, setReminder] = useState(true);

  const monthShift = (delta: number) => {
    const d = new Date(selected.getFullYear(), selected.getMonth() + delta, 1);
    setSelected(d);
  };

  // A 7-day strip starting from the selected day's week.
  const week = useMemo(() => {
    const start = new Date(selected);
    start.setDate(selected.getDate() - selected.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selected]);

  const todayKey = toDateKey();
  const selectedKey = toDateKey(selected);

  const done = () => {
    if (picked.length === 0) {
      toast.show({ message: "Pick exercises first" });
      return;
    }
    if (selectedKey < todayKey) {
      toast.show({ message: "Pick today or a future day" });
      return;
    }
    haptics.success();
    for (const exId of picked) addScheduled({ exerciseId: exId, date: selectedKey, time: `${pad(hour)}:${pad(minute)}`, reminder });
    toast.show({ message: `Scheduled ${picked.length} for ${selectedKey} at ${pad(hour)}:${pad(minute)}` });
    router.back();
  };

  const upcoming = [...schedule].filter((s) => s.date >= todayKey).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const first = getExercise(picked[0] ?? "");

  return (
    <View className="flex-1 bg-forest">
      <Photo name={first ? exerciseImage(first) : "hero-player"} className="h-[240px] w-full" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={() => router.back()}
        className="absolute right-5 top-14 size-11 items-center justify-center rounded-full bg-surface/90 active:opacity-70"
      >
        <Icon icon={X} size={22} />
      </Pressable>

      <SafeAreaView
        edges={["bottom"]}
        // SafeAreaView ignores className on native, so layout and look go in `style`.
        style={{ flex: 1, marginTop: -32, borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: "#F4EEDC" }}
      >
        <ScrollView contentContainerClassName="gap-5 px-5 pb-6 pt-5" showsVerticalScrollIndicator={false}>
          <Text variant="h2">Schedule Exercise</Text>

          <Text variant="bodySm" tone="muted">
            {picked.length ? picked.map((id) => getExercise(id)?.name).join(", ") : "No exercises selected — choose some on the Exercise tab."}
          </Text>

          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text variant="h3">Date</Text>
              <View className="flex-row items-center gap-2">
                <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => monthShift(-1)} hitSlop={8}>
                  <Icon icon={ChevronLeft} size={20} />
                </Pressable>
                <Text variant="label">
                  {MONTHS[selected.getMonth()]} {selected.getFullYear()}
                </Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => monthShift(1)} hitSlop={8}>
                  <Icon icon={ChevronRight} size={20} />
                </Pressable>
              </View>
            </View>
            <View className="flex-row justify-between">
              {week.map((d) => {
                const on = toDateKey(d) === selectedKey;
                return (
                  <Pressable
                    key={d.toISOString()}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${DOW[d.getDay()]} ${d.getDate()}`}
                    onPress={() => {
                      haptics.select();
                      setSelected(d);
                    }}
                    className={cn("h-[68px] w-[44px] items-center justify-center gap-1 rounded-2xl border", on ? "border-pink bg-pink" : "border-line bg-surface")}
                  >
                    <Text variant="caption">{DOW[d.getDay()]}</Text>
                    <Text variant="label">{d.getDate()}</Text>
                  </Pressable>
                );
              })}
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

          <Toggle checked={reminder} onChange={setReminder} label="Set Reminder" />

          {upcoming.length > 0 ? (
            <View className="gap-3">
              <Text variant="h3">Upcoming</Text>
              {upcoming.map((s) => (
                <SwipeRow key={s.id} onDelete={() => {
                  removeScheduled(s.id);
                  toast.show({ message: "Workout removed from your schedule" });
                }}>
                  <ListRow
                    title={getExercise(s.exerciseId)?.name ?? "Workout"}
                    subtitle={`${s.date}${s.reminder ? " · reminder on" : ""}`}
                    value={s.time}
                  />
                </SwipeRow>
              ))}
            </View>
          ) : null}

          <Button label="Done" block onPress={done} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
