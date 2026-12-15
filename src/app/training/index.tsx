import { useRouter } from "expo-router";
import { CalendarDays, Check, ChevronRight, Dumbbell, Flame, RotateCcw } from "lucide-react-native";
import { Fragment } from "react";
import { Alert, Pressable, View } from "react-native";

import { Button, Card, EmptyState, Header, Icon, ProgressBar, Screen, Text } from "@/components/ui";
import { usePlanToday } from "@/features/train/use-training";
import { cn } from "@/lib/cn";
import { formatShortDate, toDateKey } from "@/lib/date";
import { DELOAD_WEEK, PLAN_WEEKS } from "@/lib/training";
import { useTraining } from "@/store/training";

const weekdayShort = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString("en", { weekday: "short" });

/** The month at a glance: every session by week. Open one to see its exercises, sets, reps and weights. */
export default function TrainingPlanScreen() {
  const router = useRouter();
  const { plan, streak, finished } = usePlanToday();
  const logs = useTraining((s) => s.logs);
  const endPlan = useTraining((s) => s.endPlan);
  const today = toDateKey();

  if (!plan) {
    return (
      <Screen footer={<Button label="Build my plan" block onPress={() => router.push("/training/setup")} />}>
        <Header title="Gym plan" />
        <EmptyState icon={Dumbbell} title="No plan yet" description="Answer a few questions and get a month of workouts with sets, reps and weights." />
      </Screen>
    );
  }

  const done = plan.sessions.filter((s) => s.done).length;
  const target = plan.weekdays.length;

  const open = (id: string, isDone: boolean) => {
    const log = isDone ? logs.find((l) => l.planSessionId === id) : undefined;
    if (log) router.push({ pathname: "/training/summary/[id]", params: { id: log.id } });
    else router.push({ pathname: "/training/day/[id]", params: { id } });
  };

  return (
    <Screen className="gap-6">
      <Header title="Gym plan" />
      <Card tone="dark" className="gap-4 p-5">
        <View className="flex-row items-end justify-between">
          <View>
            <Text variant="caption" className="text-pink-soft">
              Month progress
            </Text>
            <Text variant="h1" tone="inverse">
              {done} / {plan.sessions.length}
            </Text>
          </View>
          <View className="items-end gap-1">
            <View className="flex-row items-center gap-1.5">
              <Icon icon={Flame} size={18} color="pink" />
              <Text variant="h3" tone="inverse">
                {streak.weeks} {streak.weeks === 1 ? "week" : "weeks"}
              </Text>
            </View>
            <Text variant="bodySm" className="text-surface/80">
              {Math.min(streak.thisWeek, target)} of {target} this week
            </Text>
          </View>
        </View>
        <ProgressBar progress={done / plan.sessions.length} />
      </Card>

      {finished ? (
        <Card className="gap-3">
          <Text variant="h3">You finished the month!</Text>
          <Text variant="bodySm" tone="muted">
            Build the next one. Your weights carry over.
          </Text>
          <Button label="Build next month" size="md" onPress={() => router.push("/training/setup")} />
        </Card>
      ) : null}

      {Array.from({ length: PLAN_WEEKS }, (_, i) => i + 1).map((week) => (
        <View key={week} className="gap-2">
          <Text variant="caption" tone="muted">
            Week {week}
            {week === DELOAD_WEEK ? " · lighter, to recover" : ""}
          </Text>
          <Card className="px-4 py-1">
            {plan.sessions
              .filter((s) => s.week === week)
              .map((s, i) => (
                <Fragment key={s.id}>
                  {i > 0 ? <View className="h-px bg-line" /> : null}
                  <Pressable accessibilityRole="button" onPress={() => open(s.id, s.done)} className="min-h-16 flex-row items-center gap-3 py-2 active:opacity-70">
                    <View className={cn("size-11 items-center justify-center rounded-full", s.done ? "bg-sage-soft" : s.date === today ? "bg-pink" : "bg-background")}>
                      {s.done ? <Icon icon={Check} size={20} /> : <Text variant="label">{weekdayShort(s.date)}</Text>}
                    </View>
                    <View className="flex-1">
                      <Text variant="h3">{s.title}</Text>
                      <Text variant="bodySm" tone="muted">
                        {s.date === today && !s.done ? "Today" : formatShortDate(s.date)} · {s.moves.length} exercises
                      </Text>
                    </View>
                    <Icon icon={ChevronRight} size={18} color="muted" />
                  </Pressable>
                </Fragment>
              ))}
          </Card>
        </View>
      ))}

      <View className="gap-2">
        <Button label="Open weekly planner" icon={CalendarDays} variant="secondary" size="md" block onPress={() => router.push("/planner")} />
        <Button label="New plan" icon={RotateCcw} variant="ghost" size="md" block onPress={() => router.push("/training/setup")} />
        <Button
          label="End this plan"
          variant="ghost"
          size="md"
          block
          onPress={() =>
            Alert.alert("End this plan?", "Upcoming sessions are removed. Finished workouts stay in your history.", [
              { text: "Keep it", style: "cancel" },
              { text: "End plan", style: "destructive", onPress: endPlan },
            ])
          }
        />
      </View>
    </Screen>
  );
}
