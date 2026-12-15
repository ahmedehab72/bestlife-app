import { useRouter } from "expo-router";
import { Bell, CalendarDays, ChevronRight, Menu } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";

import { AppDrawer, useDrawer } from "@/components/app-drawer";
import { Photo } from "@/components/photo";
import { Icon, Text } from "@/components/ui";
import { DailyRings } from "@/features/today/daily-rings";
import { Greeting } from "@/features/today/greeting";
import { NextReminder } from "@/features/today/next-reminder";
import { ProgressCard } from "@/features/progress/progress-card";
import { Timeline } from "@/features/today/timeline";
import { WorkoutHero } from "@/features/today/workout-hero";
import { useInbox } from "@/store/inbox";
import { useStreak } from "@/store/selectors";
import { CATEGORY_IMAGE, EXERCISE_CATEGORIES } from "@/data/exercises";
import { useUser } from "@/store/user";
import { SafeAreaView } from "react-native-safe-area-context";

/** Home: header, search, banner, goal chips, category circles, exercise cards and the daily meal schedule. */
export default function Home() {
  const router = useRouter();
  const user = useUser((s) => s.user);
  const setOpen = useDrawer((s) => s.setOpen);
  const streak = useStreak();
  const unread = useInbox((s) => s.unread);

  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-36 pt-2"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            onPress={() => setOpen(true)}
            className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon icon={Menu} size={22} />
          </Pressable>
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
                  <Text
                    variant="caption"
                    className="text-[10px] leading-[16px] text-forest"
                  >
                    {unread > 9 ? "9+" : unread}
                  </Text>
                </View>
              ) : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Today"
              onPress={() => router.push("/today")}
              className="size-11 items-center justify-center rounded-full bg-pink"
            >
              <Text variant="h3">{initial}</Text>
            </Pressable>
          </View>
        </View>

        <Greeting name={user?.name} streak={streak} />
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
              Meals, workouts and activities
            </Text>
          </View>
          <Icon icon={ChevronRight} size={20} color="surface" />
        </Pressable>
        <DailyRings />
        <WorkoutHero />
        <ProgressCard />
        <NextReminder />
        <Timeline limit={5} />

        <Text variant="h2">Explore</Text>

        <View className="gap-3">
          <Text variant="h3">Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-4"
          >
            {EXERCISE_CATEGORIES.map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.label}
                onPress={() =>
                  router.push({
                    pathname: "/category/[id]",
                    params: { id: c.id },
                  })
                }
                className="items-center gap-2 active:opacity-70"
              >
                <Photo
                  name={CATEGORY_IMAGE[c.id]}
                  className="size-[68px] rounded-full bg-line"
                />
                <Text variant="caption">{c.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/meal-plans")}
          className="flex-row items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 active:opacity-80"
        >
          <View className="flex-1 gap-1">
            <Text variant="h3">Today&apos;s meals</Text>
            <Text variant="bodySm" tone="muted">
              Log food and check your nutrition progress
            </Text>
          </View>
          <Icon icon={ChevronRight} size={20} />
        </Pressable>
      </ScrollView>
      <AppDrawer />
    </SafeAreaView>
  );
}
