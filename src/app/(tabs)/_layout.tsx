import { Tabs, useRouter } from "expo-router";
import { useEffect } from "react";

import { ChatFab } from "@/components/chat-fab";
import { TabBar } from "@/components/tab-bar";
import { QuickWaterSheet } from "@/features/water/quick-water";
import { toDateKey } from "@/lib/date";
import { usePrefs } from "@/store/prefs";
import { useTodaySummary } from "@/store/selectors";

export default function TabsLayout() {
  const router = useRouter();
  const { progress } = useTodaySummary();
  const reached = (progress?.water ?? 0) >= 1;

  // Once per day, celebrate reaching the water goal (wherever the drink was logged).
  useEffect(() => {
    if (!reached) return;
    const today = toDateKey();
    if (usePrefs.getState().goalCelebratedOn === today) return;
    usePrefs.getState().markGoalCelebrated(today);
    router.push("/goal-reached");
  }, [reached, router]);

  return (
    <>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="meal-plans" options={{ title: "My meals" }} />
        <Tabs.Screen name="exercise" options={{ title: "Exercise" }} />
        <Tabs.Screen name="progress" options={{ title: "Progress" }} />
        <Tabs.Screen name="calendar" options={{ title: "Schedule" }} />
        {/* Reached from the avatar on Home, no longer a tab. */}
        <Tabs.Screen name="profile" options={{ title: "Profile", href: null }} />
      </Tabs>
      <ChatFab />
      <QuickWaterSheet />
    </>
  );
}
