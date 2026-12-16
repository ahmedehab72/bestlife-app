import type { Session } from "@supabase/supabase-js";
import { Alert, AppState } from "react-native";

import { supabase } from "@/lib/supabase";
import { resetAvatar } from "@/store/avatar";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { usePrefs } from "@/store/prefs";
import { useReminderHistory } from "@/store/reminder-history";
import { useSession } from "@/store/session";
import { useSettings } from "@/store/settings";
import { useTraining } from "@/store/training";
import { useUser } from "@/store/user";

import { syncCatalog } from "../sync/catalog-sync";
import { pullAndMergeLogs, startLogUploadSync } from "../sync/log-sync";
import { syncState } from "../sync/sync-state";

import { pullMyFood, startMyFoodSync } from "../food/my-food-sync";
import { adoptAvatar, pushAvatar } from "../profile/avatar-sync";
import { pullCheckins, startCheckinSync } from "../progress/checkin-sync";
import { pullTraining, startTrainingSync } from "../train/training-sync";
import { useMyFood } from "@/store/my-food";
import { useProgress } from "@/store/progress";
import { useAccount } from "./account";
import { enableAllReminders, fetchGoals, fetchProfile, pullSettings, pushGoals, pushProfile, pushSettings, touchLastSeen } from "./profile-sync";

let started = false;

/** Wipes everything that belongs to a previous account on this device. */
function resetLocalData() {
  useUser.setState(useUser.getInitialState(), true);
  useGoals.setState(useGoals.getInitialState(), true);
  // A real account starts with an empty diary (no demo history).
  useDailyLog.setState({ ...useDailyLog.getInitialState(), logs: {} }, true);
  usePrefs.setState(usePrefs.getInitialState(), true);
  useSettings.setState(useSettings.getInitialState(), true);
  useProgress.setState(useProgress.getInitialState(), true);
  useMyFood.setState(useMyFood.getInitialState(), true);
  useTraining.setState(useTraining.getInitialState(), true);
  useReminderHistory.setState(useReminderHistory.getInitialState(), true);
  resetAvatar();
}

async function handleSignedIn(session: Session) {
  const uid = session.user.id;
  const email = session.user.email ?? "";
  const metaName = (session.user.user_metadata?.name as string | undefined) ?? "";
  const store = useSession.getState();

  const sameAccount = store.userId === uid;
  let turnRemindersOn = false;
  syncState.applyingRemote = true;
  try {
    if (!sameAccount) resetLocalData();

    try {
      const remote = await fetchProfile(uid, email);
      if (remote.banned) {
        Alert.alert("Account suspended", "This account has been suspended. Contact support if you think this is a mistake.");
        await supabase.auth.signOut();
        return;
      }
      useAccount.getState().set({ name: remote.name || metaName, email: remote.email });
      adoptAvatar(email, remote.avatarPath);

      if (remote.onboardingDone && remote.user) {
        useUser.getState().setUser(remote.user);
        const goals = await fetchGoals(uid);
        if (goals) useGoals.setState({ goals });
        else useGoals.getState().recalculate(remote.user);
        turnRemindersOn = await pullSettings(uid).catch(() => false);
        useSession.setState({ onboardingDone: true });
      } else if (sameAccount && store.onboardingDone && useUser.getState().user) {
        // Finished onboarding offline earlier: push it up now.
        const user = useUser.getState().user!;
        await pushProfile(uid, user, true);
        const g = useGoals.getState().goals;
        if (g) await pushGoals(uid, g);
      } else {
        useSession.setState({ onboardingDone: false });
      }
      void touchLastSeen(uid);
      void syncCatalog();
      // These check who is signed in, so the session has to be set first (otherwise a fresh login pulls nothing).
      useSession.setState({ isSignedIn: true, userId: uid });
      if (useSession.getState().onboardingDone) {
        void pullAndMergeLogs(uid).catch(() => {});
        void pullCheckins();
        void pullMyFood();
        void pullTraining(uid);
      }
    } catch {
      // Offline: keep what's on the device. A new account with no local data just goes to onboarding.
      useAccount.getState().set({ name: metaName, email });
      if (!sameAccount) useSession.setState({ onboardingDone: false });
    }

    useSession.setState({ isSignedIn: true, userId: uid });
    void pushAvatar();
  } finally {
    syncState.applyingRemote = false;
  }
  if (turnRemindersOn) {
    // After the flag is cleared, so the changed planner entries and plan are uploaded too.
    enableAllReminders();
    await pushSettings(uid).catch(() => {});
  }
}

/** Debounced upload of profile / goals / settings edits while signed in. */
function startUploadSync() {
  const timers: Record<string, ReturnType<typeof setTimeout>> = {};
  const debounce = (key: string, fn: () => Promise<void>) => {
    clearTimeout(timers[key]);
    timers[key] = setTimeout(() => void fn().catch(() => {}), 1200);
  };
  const ready = () => {
    const s = useSession.getState();
    return !syncState.applyingRemote && s.isSignedIn && s.onboardingDone && !!s.userId;
  };

  useUser.subscribe((state, prev) => {
    if (!ready() || state.user === prev.user || !state.user) return;
    const uid = useSession.getState().userId!;
    debounce("profile", () => pushProfile(uid, state.user!, true));
  });
  useGoals.subscribe((state, prev) => {
    if (!ready() || state.goals === prev.goals || !state.goals) return;
    const uid = useSession.getState().userId!;
    debounce("goals", () => pushGoals(uid, state.goals!));
  });
  const settingsChanged = () => {
    if (!ready()) return;
    const uid = useSession.getState().userId!;
    debounce("settings", () => pushSettings(uid));
  };
  useSettings.subscribe((s, prev) => {
    if (s.weightUnit !== prev.weightUnit || s.volumeUnit !== prev.volumeUnit || s.reminders !== prev.reminders) settingsChanged();
  });
  usePrefs.subscribe((s, prev) => {
    if (s.cups !== prev.cups || s.favoriteFoods !== prev.favoriteFoods || s.favoriteExercises !== prev.favoriteExercises) settingsChanged();
  });
}

/** Call once at app start: restores the session and keeps the stores in step with Supabase auth. */
export async function initAuth() {
  if (started) return;
  started = true;

  const { data } = await supabase.auth.getSession();
  const session = data.session;

  if (session) {
    const s = useSession.getState();
    if (s.userId === session.user.id && s.onboardingDone) {
      // Returning user: open instantly, refresh in the background.
      useSession.setState({ isSignedIn: true, authReady: true });
      void handleSignedIn(session);
    } else {
      await handleSignedIn(session);
      useSession.setState({ authReady: true });
    }
  } else {
    useSession.setState({ isSignedIn: false, authReady: true });
  }

  supabase.auth.onAuthStateChange((event, next) => {
    // Never await Supabase calls inside this callback (deadlocks); hop out of it first.
    if (event === "SIGNED_OUT") {
      useSession.setState({ isSignedIn: false });
    } else if (event === "SIGNED_IN" && next) {
      const s = useSession.getState();
      if (s.isSignedIn && s.userId === next.user.id) return; // token re-validation on app focus
      setTimeout(() => void handleSignedIn(next), 0);
    }
  });

  AppState.addEventListener("change", (state) => {
    const uid = useSession.getState().userId;
    if (state === "active" && uid && useSession.getState().isSignedIn) void touchLastSeen(uid);
  });

  startUploadSync();
  startLogUploadSync();
  startCheckinSync();
  startMyFoodSync();
  startTrainingSync();
}
