import { View } from "react-native";

import { Screen } from "@/components/ui";
import { DailyRings } from "@/features/today/daily-rings";
import { Greeting } from "@/features/today/greeting";
import { NextReminder } from "@/features/today/next-reminder";
import { QuickAdd } from "@/features/today/quick-add";
import { Timeline } from "@/features/today/timeline";
import { WorkoutHero } from "@/features/today/workout-hero";
import { useStreak } from "@/store/selectors";
import { useUser } from "@/store/user";

export default function Today() {
  const name = useUser((s) => s.user?.name);
  const streak = useStreak();

  return (
    <Screen className="gap-6 pb-32 pt-4">
      <Greeting name={name} streak={streak} />
      <DailyRings />
      <QuickAdd />
      <WorkoutHero />
      <View className="gap-3">
        <NextReminder />
      </View>
      <Timeline />
    </Screen>
  );
}
