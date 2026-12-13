import { Flame } from "lucide-react-native";
import { View } from "react-native";

import { Card, Header, Icon, Screen, Text } from "@/components/ui";
import { cn } from "@/lib/cn";
import { lastDays } from "@/lib/stats";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { dayQualifies, useStreaks } from "@/store/selectors";

export default function Streak() {
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  const { current, best } = useStreaks();
  const week = lastDays(logs, 7);

  return (
    <Screen className="gap-6">
      <Header title="Streak" />
      <View className="items-center gap-2 py-6">
        <View className="size-28 items-center justify-center rounded-full bg-pink-soft">
          <Icon icon={Flame} size={56} color="pink" />
        </View>
        <Text variant="display">{current}</Text>
        <Text tone="muted">{current === 1 ? "day streak" : "day streak"}</Text>
      </View>

      <Card className="gap-3">
        <Text variant="label">This week</Text>
        <View className="flex-row justify-between">
          {week.map((p) => {
            const ok = goals ? dayQualifies(p.log, goals) : false;
            return (
              <View key={p.date} className="items-center gap-2">
                <View className={cn("size-10 items-center justify-center rounded-full", ok ? "bg-pink" : "bg-line")}>
                  {ok ? <Icon icon={Flame} size={18} /> : null}
                </View>
                <Text variant="caption" tone="muted">
                  {p.label}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card className="flex-row justify-between">
        <Text tone="muted">Longest streak</Text>
        <Text variant="label">{best} days</Text>
      </Card>

      <Card tone="sage" className="gap-1">
        <Text variant="label">How a day counts</Text>
        <Text variant="bodySm">
          Reach 80% of your water goal, keep your calories within your limit, and either work out or get most of your steps.
        </Text>
      </Card>
    </Screen>
  );
}
