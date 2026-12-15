import { useLocalSearchParams, useRouter } from "expo-router";
import { Camera, Clock, Dumbbell, Flame, Layers, Trophy } from "lucide-react-native";
import { useMemo } from "react";
import { View } from "react-native";

import { Button, Card, EmptyState, Header, Icon, Screen, SegmentedControl, StatTile, Text } from "@/components/ui";
import { formatShortDate, toDateKey } from "@/lib/date";
import { goHome } from "@/lib/go-home";
import { compareWithLast, records, setsDone, volume } from "@/lib/training";
import { kgToUnit } from "@/lib/units";
import { useUnits } from "@/store/settings";
import { useTraining } from "@/store/training";
import type { Feel, TrainingLog } from "@/types";

function headline(log: TrainingLog, change: number | null) {
  if (log.light) return "Easy day done. Recovery is part of the plan.";
  if (change === null) return "Saved. Next time we'll compare with today.";
  if (change > 0) return `You lifted ${change}% more than last time`;
  if (change === 0) return "Same as last time. Staying steady counts.";
  return "A lighter day than last time. Showing up is what counts.";
}

/** What was done in one gym workout, and how it compares with the last time. */
export default function TrainingSummary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const logs = useTraining((s) => s.logs);
  const setFeel = useTraining((s) => s.setFeel);
  const { weightUnit, weight } = useUnits();
  const log = logs.find((l) => l.id === id);

  const { change, best } = useMemo(() => ({ change: log ? compareWithLast(log, logs) : null, best: log ? records(log, logs) : [] }), [log, logs]);

  if (!log) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Dumbbell} title="Workout not found" />
      </Screen>
    );
  }

  const isToday = log.date === toDateKey();

  return (
    <Screen
      className="gap-5"
      footer={
        isToday ? (
          <View className="gap-2">
            <Button label="Add today's photo & weight" icon={Camera} variant="secondary" block onPress={() => router.push("/add-checkin")} />
            <Button label="Done" block onPress={goHome} />
          </View>
        ) : null
      }
    >
      <Header onBack={isToday ? goHome : undefined} />
      <Card tone="dark" className="gap-2 p-5">
        <Text variant="caption" className="text-pink-soft">
          {log.title} · {isToday ? "Today" : formatShortDate(log.date)}
        </Text>
        <Text variant="h1" tone="inverse">
          {headline(log, change)}
        </Text>
      </Card>

      {best.length ? (
        <Card tone="food" className="gap-2">
          <View className="flex-row items-center gap-2">
            <Icon icon={Trophy} size={20} />
            <Text variant="h3">New best</Text>
          </View>
          {best.map((b) => (
            <Text key={b.name} variant="label">
              {b.name}: {weight(b.kg)}
            </Text>
          ))}
        </Card>
      ) : null}

      <View className="gap-3">
        <Text variant="h3">How did it feel?</Text>
        <SegmentedControl<Feel | "none">
          options={[
            { value: "easy", label: "Easy" },
            { value: "right", label: "Just right" },
            { value: "hard", label: "Hard" },
          ]}
          value={log.feel ?? "none"}
          onChange={(v) => {
            if (v !== "none") setFeel(log.id, v);
          }}
        />
        <Text variant="bodySm" tone="muted">
          If it was hard, your weights stay the same next time.
        </Text>
      </View>

      <View className="flex-row gap-3">
        <StatTile className="flex-1" label="Time" value={String(Math.round(log.durationSec / 60))} unit="min" icon={Clock} tone="sage" />
        <StatTile className="flex-1" label="Sets" value={String(setsDone(log.moves))} icon={Layers} tone="water" />
      </View>
      <View className="flex-row gap-3">
        <StatTile
          className="flex-1"
          label="Lifted"
          value={Math.round(kgToUnit(volume(log.moves), weightUnit)).toLocaleString("en-US")}
          unit={weightUnit}
          icon={Dumbbell}
          tone="pink"
        />
        <StatTile className="flex-1" label="Burned" value={String(log.kcal)} unit="kcal" icon={Flame} tone="food" />
      </View>

      <Card className="gap-3">
        {log.moves.map((m, i) => (
          <View key={m.moveId} className={i > 0 ? "border-t border-line pt-3" : undefined}>
            <Text variant="label">{m.name}</Text>
            <Text variant="bodySm" tone="muted">
              {m.log.map((s) => `${s.kg ? `${weight(s.kg)} × ` : ""}${s.reps}${m.unit === "sec" ? " s" : ""}`).join("  ·  ")}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
