import { useRouter } from "expo-router";
import { CheckCircle2, Clock, Dumbbell, Flame, Play, Sparkles } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Button, Card, Icon, Text } from "@/components/ui";
import { isDeload, usePlanToday, useTargets } from "@/features/train/use-training";
import { formatShortDate } from "@/lib/date";
import { sessionMinutes } from "@/lib/training";
import { useUnits } from "@/store/settings";
import { useTraining } from "@/store/training";
import type { PlanSession } from "@/types";

const PREVIEW = 3;

/** Home's gym card: continue an open workout, today's session, a rest day, or build a plan. */
export function WorkoutHero() {
  const router = useRouter();
  const active = useTraining((s) => s.active);
  const { plan, today, doneToday, next, finished, streak } = usePlanToday();

  if (active) {
    return (
      <Hero caption="Workout in progress" title={active.title}>
        <Button label="Continue" icon={Play} block onPress={() => router.push("/training/player")} />
      </Hero>
    );
  }
  if (!plan || finished) {
    return (
      <Hero
        caption={finished ? "Month complete" : "Gym plan"}
        title={finished ? "Ready for the next month?" : "Know what to train every day"}
        text={finished ? "Your weights carry over to the new plan." : "Get a month of workouts with sets, reps and weights that adjust to you."}
      >
        <Button label={finished ? "Build next month" : "Build my plan"} icon={Sparkles} block onPress={() => router.push("/training/setup")} />
      </Hero>
    );
  }
  if (today) return <TodaySession session={today} />;

  const week = `${Math.min(streak.thisWeek, plan.weekdays.length)} of ${plan.weekdays.length} workouts this week`;
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push("/training")} className="active:opacity-80">
      <Card tone="dark" className="flex-row items-center gap-4 p-5">
        <Icon icon={doneToday ? CheckCircle2 : Flame} size={28} color={doneToday ? "sage" : "pink"} />
        <View className="flex-1">
          <Text variant="h3" tone="inverse">
            {doneToday ? "Workout done today" : "Rest day"}
          </Text>
          <Text variant="bodySm" className="text-surface/80">
            {week}
            {next ? `. Next: ${next.title}, ${formatShortDate(next.date)}` : ""}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

function TodaySession({ session }: { session: PlanSession }) {
  const router = useRouter();
  const { weight } = useUnits();
  const targets = useTargets(session.moves, isDeload(session));
  const more = session.moves.length - PREVIEW;

  return (
    <Hero caption={`Today's workout · Week ${session.week}`} title={session.title}>
      <View className="flex-row gap-5">
        <View className="flex-row items-center gap-1.5">
          <Icon icon={Dumbbell} size={16} color="surface" />
          <Text variant="label" tone="inverse">
            {session.moves.length} exercises
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Icon icon={Clock} size={16} color="surface" />
          <Text variant="label" tone="inverse">
            {sessionMinutes(session.moves)} min
          </Text>
        </View>
      </View>
      <View className="gap-2">
        {session.moves.slice(0, PREVIEW).map((m, i) => (
          <View key={m.moveId} className="flex-row items-center justify-between gap-3">
            <Text variant="bodySm" className="flex-1 text-surface/90" numberOfLines={1}>
              {m.name}
            </Text>
            <Text variant="label" tone="inverse">
              {targets[i].sets} × {targets[i].reps}
              {m.unit === "sec" ? " s" : ""}
              {targets[i].kg ? ` · ${weight(targets[i].kg!)}` : ""}
            </Text>
          </View>
        ))}
        {more > 0 ? (
          <Text variant="bodySm" className="text-surface/70">
            +{more} more
          </Text>
        ) : null}
      </View>
      <Button label="Open workout" icon={Play} block onPress={() => router.push({ pathname: "/training/day/[id]", params: { id: session.id } })} />
    </Hero>
  );
}

function Hero({ caption, title, text, children }: { caption: string; title: string; text?: string; children: React.ReactNode }) {
  return (
    <Card tone="dark" className="gap-4 p-5">
      <View className="gap-1">
        <Text variant="caption" className="text-pink-soft">
          {caption}
        </Text>
        <Text variant="h2" tone="inverse">
          {title}
        </Text>
        {text ? (
          <Text variant="bodySm" className="text-surface/80">
            {text}
          </Text>
        ) : null}
      </View>
      {children}
    </Card>
  );
}
