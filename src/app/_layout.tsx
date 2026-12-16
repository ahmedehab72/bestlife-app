import "@/global.css";

import { Stack, useRouter, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";

import { ErrorState } from "@/components/ui";
import { initAuth } from "@/features/auth/auth-sync";
import { useInboxSync, useReminderTaps } from "@/features/notifications/use-inbox-sync";
import { useReminderSync } from "@/lib/use-reminder-sync";
import { useAppFonts } from "@/lib/use-app-fonts";
import { AppProviders } from "@/providers/app-providers";
import { useAvatar } from "@/store/avatar";
import { useCatalog } from "@/store/catalog";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { usePrefs } from "@/store/prefs";
import { useMyFood } from "@/store/my-food";
import { useProgress } from "@/store/progress";
import { useReminderHistory } from "@/store/reminder-history";
import { useSettings } from "@/store/settings";
import { useSession } from "@/store/session";
import { useStoresHydrated } from "@/store/storage";
import { useTraining } from "@/store/training";
import { useUser } from "@/store/user";

SplashScreen.preventAutoHideAsync();

const PERSISTED_STORES = [
  useSession,
  useUser,
  useGoals,
  useDailyLog,
  usePrefs,
  useSettings,
  useCatalog,
  useProgress,
  useMyFood,
  useTraining,
  useReminderHistory,
  useAvatar,
];

/** Catches render errors in any screen and offers a retry instead of a blank crash. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ErrorState onAction={retry} />;
}

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  const fontsReady = useAppFonts();
  const storesReady = useStoresHydrated(PERSISTED_STORES);
  const authReady = useSession((s) => s.authReady);
  const ready = fontsReady && storesReady && authReady;

  const isSignedIn = useSession((s) => s.isSignedIn);
  const onboardingDone = useSession((s) => s.onboardingDone);

  useEffect(() => {
    if (storesReady) void initAuth();
  }, [storesReady]);

  // Right after sign-up/login the guards switch from (auth) to (onboarding). The router's anchor is (tabs),
  // which isn't available yet, so it can land on a blank screen: go to the first onboarding step explicitly.
  const router = useRouter();
  const inOnboarding = isSignedIn && !onboardingDone;
  const wasInOnboarding = useRef<boolean | null>(null);
  useEffect(() => {
    if (!ready) return;
    const was = wasInOnboarding.current;
    wasInOnboarding.current = inOnboarding;
    if (was === false && inOnboarding)
      router.replace({ pathname: "/[step]", params: { step: "1" } });
  }, [ready, inOnboarding, router]);

  useReminderSync(ready && isSignedIn && onboardingDone);
  useInboxSync(ready && isSignedIn);
  useReminderTaps(ready && isSignedIn && onboardingDone);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AppProviders>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#F4EEDC" },
        }}
      >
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
          <Stack.Screen
            name="workout/[id]"
            options={{ animation: "slide_from_bottom" }}
          />
          <Stack.Screen name="category/[id]" />
          <Stack.Screen name="move/[id]" />
          <Stack.Screen name="schedule" />
          <Stack.Screen name="planner" />
          <Stack.Screen name="training/index" />
          <Stack.Screen name="training/setup" />
          <Stack.Screen name="training/day/[id]" />
          <Stack.Screen name="training/player" options={{ animation: "slide_from_bottom", gestureEnabled: false }} />
          <Stack.Screen name="training/summary/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="workout-history" />
          <Stack.Screen name="add-drink" options={{ presentation: "modal", animation: "fade" }} />
          <Stack.Screen name="drink-log" />
          <Stack.Screen name="drink/[id]" />
          <Stack.Screen name="drink-type/[id]" />
          <Stack.Screen name="my-cups" />
          <Stack.Screen
            name="goal-reached"
            options={{ presentation: "transparentModal", animation: "fade" }}
          />
          <Stack.Screen name="add-food" options={{ presentation: "modal", animation: "fade" }} />
          <Stack.Screen
            name="create-food"
            options={{ presentation: "modal", animation: "fade" }}
          />
          <Stack.Screen name="create-meal" />
          <Stack.Screen name="food/[id]" />
          <Stack.Screen name="meal/[id]" />
          <Stack.Screen name="chat" />
          <Stack.Screen name="today" />
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="water" />
          <Stack.Screen name="stats/[kind]" />
          <Stack.Screen name="journey" />
          <Stack.Screen
            name="add-checkin"
            options={{ presentation: "modal", animation: "fade" }}
          />
          <Stack.Screen name="streak" />
          <Stack.Screen name="achievements" />
          <Stack.Screen name="edit-profile" />
          <Stack.Screen name="goals" />
          <Stack.Screen name="goals-info" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="change-password" />
          <Stack.Screen name="reminders" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="help" />
        </Stack.Protected>

        {/* Dev-only component gallery, reachable at /dev/components in any state */}
        <Stack.Screen name="dev/components" />
      </Stack>
    </AppProviders>
  );
}
