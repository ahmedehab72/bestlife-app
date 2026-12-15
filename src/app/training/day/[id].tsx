import { useLocalSearchParams, useRouter } from "expo-router";
import { CalendarClock, Clock, Dumbbell, Play } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, View } from "react-native";

import { Button, Card, Chip, EmptyState, Header, Icon, Screen, Text, useToast } from "@/components/ui";
import { StrengthMoveRow } from "@/features/train/strength-move-row";
import { SwapSheet } from "@/features/train/swap-sheet";
import { catalogIdFor, isDeload, useStartWorkout, useTargets } from "@/features/train/use-training";
import { formatShortDate, toDateKey } from "@/lib/date";
import { fitMinutes, sessionMinutes } from "@/lib/training";
import { useTraining } from "@/store/training";
import type { PlannedMove } from "@/types";

const SHORT_MINUTES = 25;

/** One day of the plan with everything you need: exercises, sets, reps, weights, and ways to make it fit today. */
export default function TrainingDay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const startWorkout = useStartWorkout();
  const session = useTraining((s) => s.plan?.sessions.find((x) => x.id === id));
  const swapMove = useTraining((s) => s.swapMove);
  const catchUp = useTraining((s) => s.catchUp);
  const [short, setShort] = useState(false);
  const [tired, setTired] = useState(false);
  const [swapping, setSwapping] = useState<PlannedMove | null>(null);

  const light = tired || isDeload(session);
  const moves = useMemo(() => (session ? (short ? fitMinutes(session.moves, SHORT_MINUTES) : session.moves) : []), [session, short]);
  const targets = useTargets(moves, light);

  if (!session) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Dumbbell} title="Session not found" description="It may belong to an older plan." />
      </Screen>
    );
  }

  const isToday = session.date === toDateKey();
  const minutes = sessionMinutes(moves.map((m, i) => ({ ...m, sets: targets[i].sets })));

  const start = () => startWorkout({ title: session.title, exerciseId: catalogIdFor(session.muscles), planSessionId: session.id, moves, light });

  const postpone = () => {
    catchUp(true);
    toast.show({ message: "Moved. The rest of the plan follows." });
    router.back();
  };

  const pickSwap = (next: PlannedMove) => {
    const old = swapping;
    setSwapping(null);
    if (!old) return;
    Alert.alert(`Use ${next.name}?`, "Only this time, or every week?", [
      { text: "Every week", onPress: () => swapMove(session.id, old.moveId, next, true) },
      { text: "Only this time", onPress: () => swapMove(session.id, old.moveId, next, false) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <Screen
      className="gap-5"
      footer={
        session.done ? null : (
          <View className="gap-2">
            <Button label={isToday ? "Start workout" : "Start it now"} icon={Play} block onPress={start} />
            {isToday ? <Button label="Move to my next training day" icon={CalendarClock} variant="ghost" size="md" block onPress={postpone} /> : null}
          </View>
        )
      }
    >
      <Header />
      <Card tone="dark" className="gap-3 p-5">
        <Text variant="caption" className="text-pink-soft">
          Week {session.week} · {isToday ? "Today" : formatShortDate(session.date)}
        </Text>
        <Text variant="h1" tone="inverse">
          {session.title}
        </Text>
        <View className="flex-row gap-5">
          <View className="flex-row items-center gap-1.5">
            <Icon icon={Dumbbell} size={16} color="surface" />
            <Text variant="label" tone="inverse">
              {moves.length} exercises
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <Icon icon={Clock} size={16} color="surface" />
            <Text variant="label" tone="inverse">
              About {minutes} min
            </Text>
          </View>
        </View>
      </Card>

      {session.done ? null : (
        <View className="flex-row flex-wrap gap-2">
          <Chip label="Short on time" selected={short} onPress={() => setShort(!short)} />
          <Chip label="I'm tired" selected={tired} onPress={() => setTired(!tired)} />
        </View>
      )}

      <View className="gap-3">
        {moves.map((m, i) => (
          <StrengthMoveRow key={m.moveId} move={m} target={targets[i]} onSwap={session.done ? undefined : () => setSwapping(m)} />
        ))}
      </View>
      <SwapSheet move={swapping} used={session.moves.map((m) => m.moveId)} onPick={pickSwap} onClose={() => setSwapping(null)} />
    </Screen>
  );
}
