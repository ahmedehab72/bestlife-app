import "@/global.css";

import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { useAppFonts } from "@/lib/use-app-fonts";
import { AppProviders } from "@/providers/app-providers";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
import { useStoresHydrated } from "@/store/storage";
import { useUser } from "@/store/user";

SplashScreen.preventAutoHideAsync();

const PERSISTED_STORES = [useSession, useUser, useGoals, useDailyLog];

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
          <Stack.Screen name="add-drink" options={{ presentation: "modal" }} />
          <Stack.Screen name="add-food" options={{ presentation: "modal" }} />
        </Stack.Protected>

        {/* Dev-only component gallery, reachable at /dev/components in any state */}
        <Stack.Screen name="dev/components" />
      </Stack>
    </AppProviders>
  );
}
