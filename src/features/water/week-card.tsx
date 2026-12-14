import { useMemo } from "react";
import { View } from "react-native";

import { Card, Text } from "@/components/ui";
import { BarChart } from "@/features/progress/bar-chart";
import { getDrinkType } from "@/lib/catalog";
import { goalDays, lastDays } from "@/lib/stats";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { dayTotals } from "@/store/selectors";
import { useUnits } from "@/store/settings";

/** Last 7 days of hydration against the goal, how many days you hit it and your most-drunk drink. */
export function WeekCard() {
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  const { volNum, vol } = useUnits();

  const points = useMemo(() => lastDays(logs, 7), [logs]);
  const top = useMemo(() => {
    const byType = new Map<string, number>();
    for (const p of points) for (const d of p.log?.drinks ?? []) byType.set(d.typeId, (byType.get(d.typeId) ?? 0) + d.amountMl);
    return [...byType.entries()].sort((a, b) => b[1] - a[1])[0];
  }, [points]);

  if (!goals) return null;
  const values = points.map((p) => (p.log ? volNum(dayTotals(p.log).hydrationMl) : 0));
  const hit = goalDays(points, goals);

  return (
    <Card className="gap-4">
      <View className="flex-row items-center justify-between">
        <Text variant="h3">This week</Text>
        <View className="rounded-full bg-water-soft px-3 py-1">
          <Text variant="label">{hit}/7 goal days</Text>
        </View>
      </View>
      <BarChart values={values} labels={points.map((p) => p.label)} goal={volNum(goals.waterMl)} />
      {top ? (
        <Text variant="bodySm" tone="muted">
          Most drunk: {getDrinkType(top[0])?.name ?? "Water"} · {vol(top[1])}
        </Text>
      ) : null}
    </Card>
  );
}
