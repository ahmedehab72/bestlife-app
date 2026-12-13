import { Reveal } from "@/components/reveal";
import { Header, Screen } from "@/components/ui";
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
    <Screen className="gap-6">
      <Header title="Today" />
      <Reveal>
        <Greeting name={name} streak={streak} />
      </Reveal>
      <Reveal index={1}>
        <DailyRings />
      </Reveal>
      <Reveal index={2}>
        <QuickAdd />
      </Reveal>
      <WorkoutHero />
      <NextReminder />
      <Reveal index={3}>
        <Timeline />
      </Reveal>
    </Screen>
  );
}
