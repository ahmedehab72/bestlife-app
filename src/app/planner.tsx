import { useLocalSearchParams, useRouter } from "expo-router";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Dumbbell, Plus, Utensils } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, ScrollView, View, useWindowDimensions, type ScrollViewInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Header, Icon, Text } from "@/components/ui";
import { CalendarEditor } from "@/features/planner/calendar-editor";
import { planEntries, plannerEntries, type PlannerEntry } from "@/features/planner/entries";
import { useExerciseLookup } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { addDays, formatShortDate, toDateKey } from "@/lib/date";
import { usePrefs } from "@/store/prefs";
import { useTraining } from "@/store/training";

const HOURS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);
const ROW_HEIGHT = 52;
const DAY_NAMES = new Intl.DateTimeFormat("en", { weekday: "short" });
const EVENT_STYLES = {
  meal: { icon: Utensils, color: "bg-food-soft" },
  workout: { icon: Dumbbell, color: "bg-pink-soft" },
  activity: { icon: CalendarDays, color: "bg-sage-soft" },
};

function weekStart(date: Date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

type Selection = { date: string; time: string; entry?: PlannerEntry };

/** The planner calendar. As a bottom-tab screen ("Schedule") it has no back button and leaves room for the floating bar. */
export function PlannerScreen({ asTab = false }: { asTab?: boolean }) {
  const { entryId } = useLocalSearchParams<{ entryId?: string }>();
  const calendar = usePrefs((state) => state.calendar);
  const workouts = usePrefs((state) => state.schedule);
  const router = useRouter();
  const plan = useTraining((state) => state.plan);
  const catchUp = useTraining((state) => state.catchUp);
  const getExercise = useExerciseLookup();
  useEffect(() => catchUp(), [catchUp]);
  const allEntries = [...planEntries(plan), ...plannerEntries(calendar, workouts, (id) => getExercise(id)?.name)];
  const [initialEntry] = useState(() => allEntries.find((entry) => entry.id === entryId));
  const [week, setWeek] = useState(() => weekStart(initialEntry ? new Date(`${initialEntry.date}T12:00:00`) : new Date()));
  const [selection, setSelection] = useState<Selection | null>(() => initialEntry ? { date: initialEntry.date, time: initialEntry.time, entry: initialEntry } : null);
  const { width } = useWindowDimensions();
  const grid = useRef<ScrollViewInstance>(null);
  const hours = useRef<ScrollViewInstance>(null);
  const [gridOffset] = useState(() => new Animated.Value(0));
  const positioned = useRef(false);
  const positionedDay = useRef(false);
  const today = toDateKey();
  const days = Array.from({ length: 7 }, (_, index) => addDays(week, index));
  const keys = days.map(toDateKey);
  const isCurrentWeek = keys.includes(today);
  const dayWidth = Math.max(88, Math.floor((width - 84) / 7));

  const entries = allEntries.filter((entry) => keys.includes(entry.date)).sort((a, b) => a.time.localeCompare(b.time));

  const slots = new Map<string, PlannerEntry[]>();
  for (const entry of entries) {
    const key = `${entry.date} ${entry.time.slice(0, 2)}`;
    const existing = slots.get(key);
    if (existing) existing.push(entry);
    else slots.set(key, [entry]);
  }

  const showToday = () => {
    setWeek(weekStart(new Date()));
    grid.current?.scrollTo({ x: ((new Date().getDay() + 6) % 7) * dayWidth, animated: true });
  };

  return (
    // flex must be in `style`: this SafeAreaView ignores className on native, which collapses the grid.
    <SafeAreaView style={{ flex: 1, paddingBottom: asTab ? 96 : 0 }} className="bg-background">
      <View className="gap-4 px-4 pb-3">
        <Header title={asTab ? "Schedule" : "My Planner"} hideBack={asTab} />
        <View className="flex-row items-center justify-between gap-2">
          <WeekArrow direction="previous" onPress={() => setWeek(addDays(week, -7))} />
          <View className="flex-1 items-center">
            <Text variant="h3">{formatShortDate(keys[0])} – {formatShortDate(keys[6])}</Text>
            <Text variant="bodySm" tone="muted">{entries.filter((entry) => entry.completed).length} of {entries.length} done</Text>
          </View>
          <WeekArrow direction="next" onPress={() => setWeek(addDays(week, 7))} />
        </View>
        <View className="flex-row items-center justify-between gap-2">
          <Text variant="bodySm" tone="muted" className="flex-1">Swipe for days. Tap a time to add.</Text>
          <Button label="Today" size="sm" variant={isCurrentWeek ? "soft" : "secondary"} onPress={showToday} />
        </View>
      </View>

      <View className="mx-4 mb-2 flex-1 overflow-hidden rounded-card border border-line bg-surface">
        <Animated.ScrollView
          horizontal
          ref={grid}
          nestedScrollEnabled
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: gridOffset } } }], { useNativeDriver: Platform.OS !== "web" })}
          onContentSizeChange={() => {
            if (!initialEntry || positionedDay.current) return;
            positionedDay.current = true;
            grid.current?.scrollTo({ x: keys.indexOf(initialEntry.date) * dayWidth, animated: false });
          }}
        >
          <View style={{ width: 50 + dayWidth * days.length }} className="shrink-0 self-stretch">
            <View className="flex-row border-b border-line bg-forest">
              <Animated.View style={{ transform: [{ translateX: gridOffset }], zIndex: 1 }} className="w-[50px] items-center justify-center bg-forest">
                <Text variant="caption" tone="inverse">Time</Text>
              </Animated.View>
              {days.map((day, index) => (
                <View key={keys[index]} style={{ width: dayWidth }} className="items-center gap-0.5 py-2">
                  <Text variant="caption" tone="inverse">{DAY_NAMES.format(day)}</Text>
                  <View className={cn("size-7 items-center justify-center rounded-full", keys[index] === today && "bg-pink")}>
                    <Text variant="label" tone={keys[index] === today ? "default" : "inverse"}>{day.getDate()}</Text>
                  </View>
                </View>
              ))}
            </View>
            <ScrollView
              ref={hours}
              nestedScrollEnabled
              onContentSizeChange={() => {
                if (positioned.current) return;
                positioned.current = true;
                const hour = initialEntry ? Number(initialEntry.time.slice(0, 2)) : 7;
                hours.current?.scrollTo({ y: hour * ROW_HEIGHT, animated: false });
              }}
            >
              {HOURS.map((time) => (
                <View key={time} style={{ minHeight: ROW_HEIGHT }} className="flex-row border-b border-line">
                  <Animated.View style={{ transform: [{ translateX: gridOffset }], zIndex: 1 }} className="w-[50px] items-center border-r border-line bg-surface pt-3">
                    <Text variant="bodySm" tone="muted">{time}</Text>
                  </Animated.View>
                  {keys.map((date) => {
                    const items = slots.get(`${date} ${time.slice(0, 2)}`) ?? [];
                    return (
                      <View key={date} style={{ width: dayWidth }} className={cn("border-r border-line", date === today && "bg-food-soft/30")}>
                        {items.map((entry) => (
                          <Pressable
                            key={entry.id}
                            accessibilityRole="button"
                            accessibilityLabel={`${entry.time}, ${entry.title}${entry.completed ? ", done" : ""}`}
                            onPress={() => entry.planSession ? router.push({ pathname: "/training/day/[id]", params: { id: entry.id } }) : setSelection({ date, time: entry.time, entry })}
                            style={{ minHeight: 44 }}
                            className={cn("m-1 gap-1 rounded-xl px-2 py-1.5 active:opacity-70", EVENT_STYLES[entry.kind].color, entry.completed && "opacity-70")}
                          >
                            <View className="flex-row items-center justify-between gap-1">
                              <Text variant="bodySm">{entry.time}</Text>
                              <Icon icon={entry.completed ? Check : EVENT_STYLES[entry.kind].icon} size={12} />
                            </View>
                            <Text variant="label" className="normal-case tracking-normal" numberOfLines={2}>{entry.title}</Text>
                          </Pressable>
                        ))}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Add on ${formatShortDate(date)} at ${time}`}
                          onPress={() => setSelection({ date, time })}
                          style={{ minHeight: 44 }}
                          className="flex-1 items-center justify-center active:bg-sage-soft"
                        >
                          <Icon icon={Plus} size={15} color="muted" />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              ))}
            </ScrollView>
          </View>
        </Animated.ScrollView>
      </View>
      {selection ? <CalendarEditor {...selection} onClose={() => setSelection(null)} /> : null}
    </SafeAreaView>
  );
}

function WeekArrow({ direction, onPress }: { direction: "previous" | "next"; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === "previous" ? "Previous week" : "Next week"}
      onPress={onPress}
      className="size-11 items-center justify-center rounded-full border border-line bg-surface active:bg-sage-soft"
    >
      <Icon icon={direction === "previous" ? ChevronLeft : ChevronRight} size={20} />
    </Pressable>
  );
}

export default function Planner() {
  return <PlannerScreen />;
}
