import "@/global.css";

import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { useAppFonts } from "@/lib/use-app-fonts";
import { AppProviders } from "@/providers/app-providers";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { usePrefs } from "@/store/prefs";
import { useSession } from "@/store/session";
import { useStoresHydrated } from "@/store/storage";
import { useUser } from "@/store/user";

SplashScreen.preventAutoHideAsync();

const PERSISTED_STORES = [useSession, useUser, useGoals, useDailyLog, usePrefs];

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  const fontsReady = useAppFonts();
  const storesReady = useStoresHydrated(PERSISTED_STORES);
  const ready = fontsReady && storesReady;

  const isSignedIn = useSession((s) => s.isSignedIn);
  const onboardingDone = useSession((s) => s.onboardingDone);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#F4EEDC" } }}>
        {/* Not signed in → auth */}
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Signed in but onboarding unfinished → onboarding */}
        <Stack.Protected guard={isSignedIn && !onboardingDone}>
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>

        {/* Otherwise → the app */}
        <Stack.Protected guard={isSignedIn && onboardingDone}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="workout/[id]" options={{ animation: "slide_from_bottom" }} />
          <Stack.Screen name="category/[id]" />
          <Stack.Screen name="schedule" />
          <Stack.Screen name="workout-history" />
          <Stack.Screen name="add-drink" options={{ presentation: "modal" }} />
          <Stack.Screen name="drink-log" />
          <Stack.Screen name="drink/[id]" />
          <Stack.Screen name="my-cups" />
          <Stack.Screen name="goal-reached" options={{ presentation: "transparentModal", animation: "fade" }} />
          <Stack.Screen name="add-food" options={{ presentation: "modal" }} />
          <Stack.Screen name="food/[id]" />
          <Stack.Screen name="meal/[id]" />
          <Stack.Screen name="meal-plans" />
        </Stack.Protected>

        {/* Dev-only component gallery, reachable at /dev/components in any state */}
        <Stack.Screen name="dev/components" />
      </Stack>
    </AppProviders>
  );
}
