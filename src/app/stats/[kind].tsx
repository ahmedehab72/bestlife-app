import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { Card, Header, Screen, SegmentedControl, Text } from "@/components/ui";
import { BarChart } from "@/features/progress/bar-chart";
import { goalDays, lastDays, type Range } from "@/lib/stats";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { dayTotals } from "@/store/selectors";
import { useUnits } from "@/store/settings";

function Summary({ items }: { items: { label: string; value: string }[] }) {
  return (
    <View className="flex-row gap-3">
      {items.map((i) => (
        <Card key={i.label} className="flex-1 items-center gap-1 px-2">
          <Text variant="h2">{i.value}</Text>
          <Text variant="caption" tone="muted" className="text-center">
            {i.label}
          </Text>
        </Card>
      ))}
    </View>
  );
}

export default function Stats() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  const { vol, volNum } = useUnits();
  const [range, setRange] = useState<Exclude<Range, "today">>("week");

  const points = useMemo(() => lastDays(logs, range === "week" ? 7 : 30), [logs, range]);
  const totals = points.map((p) => (p.log ? dayTotals(p.log) : null));
  const logged = totals.filter((t): t is NonNullable<typeof t> => !!t);
  const sum = (f: (t: (typeof logged)[number]) => number) => logged.reduce((a, t) => a + f(t), 0);
  const avg = (f: (t: (typeof logged)[number]) => number) => (logged.length ? Math.round(sum(f) / logged.length) : 0);
  const labels = points.map((p) => p.label);

  if (!goals) return null;

  const title = kind === "water" ? "Water" : kind === "food" ? "Food" : "Training";

  return (
    <Screen className="gap-6">
      <Header title={title} />
      <SegmentedControl
        options={[
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={range}
        onChange={setRange}
      />

      {kind === "water" ? (
        <>
          <Card>
            <BarChart values={totals.map((t) => (t ? volNum(t.hydrationMl) : 0))} labels={labels} goal={volNum(goals.waterMl)} color="bg-water" />
          </Card>
          <Summary
            items={[
              { label: "Daily average", value: vol(avg((t) => t.hydrationMl)) },
              { label: "Goal days", value: `${Math.round((goalDays(points, goals) / points.length) * 100)}%` },
              { label: "Best day", value: vol(Math.max(0, ...logged.map((t) => t.hydrationMl))) },
            ]}
          />
        </>
      ) : kind === "food" ? (
        <>
          <Card>
            <BarChart values={totals.map((t) => t?.caloriesIn ?? 0)} labels={labels} goal={goals.calories} color="bg-food" />
          </Card>
          <Summary
            items={[
              { label: "Avg kcal", value: String(avg((t) => t.caloriesIn)) },
              { label: "Goal", value: String(goals.calories) },
            ]}
          />
          <Summary
            items={[
              { label: "Protein avg", value: `${avg((t) => t.macros.protein)} g` },
              { label: "Carbs avg", value: `${avg((t) => t.macros.carbs)} g` },
              { label: "Fat avg", value: `${avg((t) => t.macros.fat)} g` },
            ]}
          />
        </>
      ) : (
        <>
          <Card>
            <BarChart values={totals.map((t) => t?.workoutMinutes ?? 0)} labels={labels} goal={goals.workoutMinutes} color="bg-pink" />
          </Card>
          <Summary
            items={[
              { label: "Total minutes", value: String(sum((t) => t.workoutMinutes)) },
              { label: "Calories burned", value: String(sum((t) => t.caloriesOut)) },
              { label: "Workouts", value: String(points.reduce((n, p) => n + (p.log?.workouts.length ?? 0), 0)) },
            ]}
          />
        </>
      )}
    </Screen>
  );
}
