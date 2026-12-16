import { useRouter } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";

import { onReminderOpened, onReminderShown } from "@/lib/notifications";
import { useInbox } from "@/store/inbox";
import { useReminderHistory } from "@/store/reminder-history";

import { hrefFor } from "./inbox";

/** Keeps the bell badge fresh: when the app starts and every time it comes back to the foreground (no realtime). */
export function useInboxSync(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const collect = () => useReminderHistory.getState().collect();
    const refresh = () => {
      collect();
      void useInbox
        .getState()
        .refresh()
        .catch(() => {});
    };
    refresh();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    const stopReminders = onReminderShown(collect);
    // Catches reminders that come due while the app is open (the web gets no event for them).
    const timer = setInterval(collect, 20000);
    return () => {
      clearInterval(timer);
      sub.remove();
      stopReminders();
    };
  }, [enabled]);
}

/** Tapping a reminder on the phone opens the screen it is about. */
export function useReminderTaps(enabled: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!enabled) return;
    return onReminderOpened((route, targetId) => {
      const href = hrefFor(route, targetId);
      // Wait a tick: on a cold start the navigator has only just mounted.
      if (href) setTimeout(() => router.push(href), 0);
    });
  }, [enabled, router]);
}
