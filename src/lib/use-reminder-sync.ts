import { useEffect } from "react";

import { syncReminders } from "@/lib/notifications";
import { usePrefs } from "@/store/prefs";
import { useSettings } from "@/store/settings";
import { useUser } from "@/store/user";

/** Keeps the OS-scheduled notifications in step with reminders, schedule and wake/sleep times. */
export function useReminderSync(enabled: boolean) {
  const reminders = useSettings((s) => s.reminders);
  const schedule = usePrefs((s) => s.schedule);
  const calendar = usePrefs((s) => s.calendar);
  const wake = useUser((s) => s.user?.wakeTime ?? "07:00");
  const sleep = useUser((s) => s.user?.sleepTime ?? "23:00");

  useEffect(() => {
    syncReminders(enabled ? reminders : [], enabled ? schedule : [], wake, sleep, enabled ? calendar : []).catch(() => {
      // Scheduling is best-effort (e.g. unsupported in some runtimes); never crash the app.
    });
  }, [enabled, reminders, schedule, wake, sleep, calendar]);
}
