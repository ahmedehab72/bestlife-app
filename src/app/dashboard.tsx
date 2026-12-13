import { Droplet, Dumbbell, Footprints, HeartPulse, MoonStar, Utensils } from "lucide-react-native";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { Header, Screen, SegmentedControl, StatTile, Text } from "@/components/ui";
import { lastDays, RANGE_DAYS, summarize, type Range } from "@/lib/stats";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { useUnits } from "@/store/settings";

const dash = (n: number, unit = "") => (n > 0 ? `${n.toLocaleString("en-US")}${unit}` : "—");

export default function Dashboard() {
  const logs = useDailyLog((s) => s.logs);
  const goals = useGoals((s) => s.goals);
  const { volumeUnit, volNum } = useUnits();
  const [range, setRange] = useState<Range>("week");

  const s = useMemo(() => summarize(lastDays(logs, RANGE_DAYS[range])), [logs, range]);
  const per = range === "today" ? "" : "avg / day";

  return (
    <Screen className="gap-6">
      <Header title="Dashboard" />
      <SegmentedControl
        options={[
          { value: "today", label: "Today" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={range}
        onChange={setRange}
      />
      {per ? (
        <Text variant="bodySm" tone="muted" className="-mt-3">
          Daily averages for the last {RANGE_DAYS[range]} days
        </Text>
      ) : null}

      <View className="gap-3">
        <View className="flex-row gap-3">
          <StatTile className="flex-1" label="Steps" value={dash(s.steps)} icon={Footprints} tone="sage" progress={goals ? s.steps / goals.steps : undefined} />
          <StatTile className="flex-1" label="Heart rate" value={dash(s.heartRate)} unit={s.heartRate ? "bpm" : undefined} icon={HeartPulse} tone="pink" />
        </View>
        <View className="flex-row gap-3">
          <StatTile className="flex-1" label="Calories" value={dash(s.calories)} unit={s.calories ? "kcal" : undefined} icon={Utensils} tone="food" progress={goals ? s.calories / goals.calories : undefined} />
          <StatTile className="flex-1" label="Sleep" value={dash(s.sleep)} unit={s.sleep ? "h" : undefined} icon={MoonStar} tone="sage" progress={s.sleep / 8} />
        </View>
        <View className="flex-row gap-3">
          <StatTile className="flex-1" label="Water" value={dash(volNum(s.water))} unit={s.water ? volumeUnit : undefined} icon={Droplet} tone="water" progress={goals ? s.water / goals.waterMl : undefined} />
          <StatTile className="flex-1" label="Workout" value={dash(s.workoutMin)} unit={s.workoutMin ? "min" : undefined} icon={Dumbbell} tone="pink" progress={goals ? s.workoutMin / goals.workoutMinutes : undefined} />
        </View>
      </View>

    </Screen>
  );
}
