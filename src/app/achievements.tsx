import { Award, Lock } from "lucide-react-native";
import { View } from "react-native";

import { Header, Icon, ProgressBar, Screen, Text } from "@/components/ui";
import { computeAchievements } from "@/lib/achievements";
import { cn } from "@/lib/cn";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { useStreaks } from "@/store/selectors";

export default function Achievements() {
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  const { best } = useStreaks();
  if (!goals) return null;

  const list = computeAchievements(logs, goals, best);
  const unlocked = list.filter((a) => a.unlocked).length;

  return (
    <Screen className="gap-5">
      <Header title="Achievements" />
      <Text tone="muted">
        {unlocked} of {list.length} unlocked
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {list.map((a) => (
          <View
            key={a.id}
            accessibilityLabel={`${a.title}, ${a.unlocked ? "unlocked" : "locked"}`}
            className={cn(
              "w-[48%] grow gap-3 rounded-card border p-4",
              a.unlocked ? "border-pink bg-pink-soft" : "border-line bg-surface",
            )}
          >
            <View className={cn("size-12 items-center justify-center rounded-full", a.unlocked ? "bg-pink" : "bg-line")}>
              <Icon icon={a.unlocked ? Award : Lock} size={22} color={a.unlocked ? "forest" : "muted"} />
            </View>
            <View className="gap-0.5">
              <Text variant="label">{a.title}</Text>
              <Text variant="bodySm" tone="muted">
                {a.description}
              </Text>
            </View>
            {a.unlocked ? null : <ProgressBar progress={a.value / a.target} color="forest" />}
            {a.unlocked ? null : (
              <Text variant="caption" tone="muted" className="normal-case tracking-normal">
                {a.value} / {a.target}
              </Text>
            )}
          </View>
        ))}
      </View>
    </Screen>
  );
}
