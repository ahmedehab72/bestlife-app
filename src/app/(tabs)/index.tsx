import { useRouter } from "expo-router";
import { Bell, ChevronRight, Menu } from "lucide-react-native";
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
import { useStreak } from "@/store/selectors";
import { CATEGORY_IMAGE, EXERCISE_CATEGORIES } from "@/data/exercises";
import { useMealPlans } from "@/lib/catalog";
import { totalsFor } from "@/lib/nutrition";
import { useUser } from "@/store/user";
import { SafeAreaView } from "react-native-safe-area-context";

/** Home: header, search, banner, goal chips, category circles, exercise and meal photo cards. */
export default function Home() {
  const router = useRouter();
  const user = useUser((s) => s.user);
  const setOpen = useDrawer((s) => s.setOpen);
  const streak = useStreak();

  const mealPlans = useMealPlans();
  const meals = mealPlans.filter((p) => p.image);
  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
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

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text variant="h3">Meal Plans</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/meal-plans")}
              className="flex-row items-center gap-1 py-2"
            >
              <Text variant="label" tone="accent">
                See All
              </Text>
              <Icon icon={ChevronRight} size={16} color="pink" />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-4"
          >
            {meals.map((m) => (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                onPress={() => router.push("/meal-plans")}
                className="w-[200px] gap-2 active:opacity-80"
              >
                <Photo
                  name={m.image ?? ""}
                  className="h-[130px] w-full rounded-[20px] bg-line"
                />
                <Text variant="label" numberOfLines={2}>
                  {m.name}
                </Text>
                <Text variant="caption" tone="muted">
                  {totalsFor(m.items).calories} Kcal
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
      <AppDrawer />
    </SafeAreaView>
  );
}
