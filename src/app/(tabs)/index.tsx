import { useRouter } from "expo-router";
import { Bell, CalendarDays, ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon, Text } from "@/components/ui";
import { DailyRings } from "@/features/today/daily-rings";
import { Greeting } from "@/features/today/greeting";
import { nextGlassTime } from "@/features/today/next-reminder";
import { ProgressCard } from "@/features/progress/progress-card";
import { Timeline } from "@/features/today/timeline";
import { WorkoutHero } from "@/features/today/workout-hero";
import { useInbox } from "@/store/inbox";
import { useUnreadReminders } from "@/store/reminder-history";
import { useStreak } from "@/store/selectors";
import { useUser } from "@/store/user";

/** Home: today only. Greeting, daily rings, workout, planner, today's log and progress. Other areas live in the tabs. */
export default function Home() {
  const router = useRouter();
  const user = useUser((s) => s.user);
  const streak = useStreak();
  const unread = useInbox((s) => s.unread) + useUnreadReminders();

  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();
  const nextGlass = user ? nextGlassTime(new Date(), user.wakeTime, user.sleepTime) : null;

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-36 pt-2"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Greeting
          name={user?.name}
          streak={streak}
          right={
            <View className="flex-row items-center gap-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                onPress={() => router.push("/notifications")}
                className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
              >
                <Icon icon={Bell} size={20} />
                {unread > 0 ? (
                  <View className="absolute -right-0.5 -top-0.5 min-w-[18px] items-center rounded-full bg-pink px-1">
                    <Text variant="caption" className="text-[10px] leading-[16px] text-forest">
                      {unread > 9 ? "9+" : unread}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Profile"
                onPress={() => router.push("/profile")}
                className="size-11 items-center justify-center rounded-full bg-pink active:opacity-80"
              >
                <Text variant="h3">{initial}</Text>
              </Pressable>
            </View>
          }
        />

        <DailyRings />
        <WorkoutHero />

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/planner")}
          className="flex-row items-center gap-3 rounded-card bg-forest p-4 active:opacity-80"
        >
          <View className="size-11 items-center justify-center rounded-full bg-sage-soft">
            <Icon icon={CalendarDays} size={21} />
          </View>
          <View className="flex-1">
            <Text variant="h3" tone="inverse">
              Weekly planner
            </Text>
            <Text variant="bodySm" tone="inverse" className="opacity-80">
              {nextGlass ? `Next water reminder · ${nextGlass}` : "Meals, workouts and activities"}
            </Text>
          </View>
          <Icon icon={ChevronRight} size={20} color="surface" />
        </Pressable>

        <Timeline limit={5} />
        <ProgressCard />
      </ScrollView>
    </SafeAreaView>
  );
}
