import { Tabs, useRouter } from "expo-router";
import { useEffect } from "react";

import { TabBar } from "@/components/tab-bar";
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
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Today" }} />
      <Tabs.Screen name="train" options={{ title: "Train" }} />
      <Tabs.Screen name="nutrition" options={{ title: "Nutrition" }} />
      <Tabs.Screen name="progress" options={{ title: "Progress" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
