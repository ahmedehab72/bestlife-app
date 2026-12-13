import { useEffect } from "react";

import { syncReminders } from "@/lib/notifications";
import { usePrefs } from "@/store/prefs";
import { useSettings } from "@/store/settings";
import { useUser } from "@/store/user";

/** Keeps the OS-scheduled notifications in step with reminders, schedule and wake/sleep times. */
export function useReminderSync(enabled: boolean) {
  const reminders = useSettings((s) => s.reminders);
  const schedule = usePrefs((s) => s.schedule);
  const wake = useUser((s) => s.user?.wakeTime ?? "07:00");
  const sleep = useUser((s) => s.user?.sleepTime ?? "23:00");

  useEffect(() => {
    if (!enabled) return;
    syncReminders(reminders, schedule, wake, sleep).catch(() => {
      // Scheduling is best-effort (e.g. unsupported in some runtimes); never crash the app.
    });
  }, [enabled, reminders, schedule, wake, sleep]);
}
