import { useEffect, useState } from "react";

import { planEntries } from "@/features/planner/entries";
import { addDays, toDateKey } from "@/lib/date";
import { requestNotificationPermission, syncReminders } from "@/lib/notifications";
import { usePrefs } from "@/store/prefs";
import { useSettings } from "@/store/settings";
import { useTraining } from "@/store/training";
import { useUser } from "@/store/user";

/** Keeps the OS-scheduled notifications in step with reminders, schedule and wake/sleep times. */
export function useReminderSync(enabled: boolean) {
  const reminders = useSettings((s) => s.reminders);
  const schedule = usePrefs((s) => s.schedule);
  const calendar = usePrefs((s) => s.calendar);
  const plan = useTraining((s) => s.plan);
  const wake = useUser((s) => s.user?.wakeTime ?? "07:00");
  const sleep = useUser((s) => s.user?.sleepTime ?? "23:00");

  // Reminders are on by default, so ask for permission once; without it they only show on the Notifications page.
  const [answered, setAnswered] = useState(false);
  useEffect(() => {
    if (!enabled || useSettings.getState().askedPermission) return;
    useSettings.setState({ askedPermission: true });
    void requestNotificationPermission()
      .catch(() => false)
      .then(() => setAnswered(true)); // queue everything again, now that the phone may allow it
  }, [enabled]);

  useEffect(() => {
    // iOS keeps at most 64 scheduled notifications, so only the next two weeks of the gym plan are queued.
    const until = toDateKey(addDays(new Date(), 14));
    const gym = planEntries(plan).filter((s) => s.date <= until);
    syncReminders(enabled ? reminders : [], enabled ? schedule : [], wake, sleep, enabled ? [...calendar, ...gym] : []).catch(() => {
      // Scheduling is best-effort (e.g. unsupported in some runtimes); never crash the app.
    });
  }, [enabled, answered, reminders, schedule, wake, sleep, calendar, plan]);
}
