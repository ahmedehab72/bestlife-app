import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

import type { Reminder } from "@/store/settings";
import type { CalendarEntry, ScheduledWorkout } from "@/store/prefs";
import { findExercise } from "@/lib/catalog";
import { mealLabel } from "@/features/food/meal-types";
import { plannerEntries } from "@/features/planner/entries";

const supported = Platform.OS !== "web";
export const supportsLocalReminders = supported;
const CHANNEL = "reminders";
let requestedExactAlarm = false;

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Reminders",
      importance: AndroidImportance.DEFAULT,
    });
  }
}

/** Asks for notification permission (shows the system prompt if needed). */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!supported) return false;
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (!supported) return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function requestPlannerReminderPermission() {
  const allowed = await requestNotificationPermission();
  if (!allowed || Platform.OS !== "android") return { allowed, exact: allowed };

  const exact = await Notifications.getExactAlarmPermissionsAsync().catch(
    () => ({ granted: false, canAskAgain: false }),
  );
  if (exact.granted || !exact.canAskAgain || requestedExactAlarm)
    return { allowed, exact: exact.granted };
  requestedExactAlarm = true;
  const result = await Notifications.requestExactAlarmPermissionsAsync().catch(
    () => exact,
  );
  return { allowed, exact: result.granted };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

type Slot = { title: string; body: string; minutes: number; days: number[] };

/** Everything that should fire, expressed as (minute-of-day, days). */
export function buildSlots(
  reminders: Reminder[],
  wake: string,
  sleep: string,
): Slot[] {
  const slots: Slot[] = [];

  for (const r of reminders) {
    if (!r.enabled) continue;
    if (r.kind === "water") {
      // Only during waking hours: every N hours between wake-up and bedtime.
      const start = toMinutes(wake);
      let end = toMinutes(sleep);
      if (end <= start) end += 24 * 60; // bedtime after midnight
      const step = (r.everyHours ?? 2) * 60;
      for (let t = start + step; t < end; t += step) {
        slots.push({
          title: "Time for water",
          body: "Have a glass — your body will thank you.",
          minutes: t % (24 * 60),
          days: r.days,
        });
      }
    } else if (r.kind === "workout") {
      slots.push({
        title: "Workout time",
        body: "Your workout is waiting. Let's move!",
        minutes: toMinutes(r.time),
        days: r.days,
      });
    } else {
      slots.push({
        title: r.label,
        body: "Take a moment to log your meal.",
        minutes: toMinutes(r.time),
        days: r.days,
      });
    }
  }

  return slots;
}

/** Replaces every scheduled notification with the current reminders. Safe to call often. */
let reminderSync = Promise.resolve();

export function syncReminders(
  reminders: Reminder[],
  schedule: ScheduledWorkout[],
  wake: string,
  sleep: string,
  calendar: CalendarEntry[],
): Promise<void> {
  reminderSync = reminderSync
    .catch(() => {})
    .then(() => replaceReminders(reminders, schedule, wake, sleep, calendar));
  return reminderSync;
}

async function replaceReminders(
  reminders: Reminder[],
  schedule: ScheduledWorkout[],
  wake: string,
  sleep: string,
  calendar: CalendarEntry[],
): Promise<void> {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!(await hasNotificationPermission())) return;
  await ensureChannel();

  const events = plannerEntries(
    calendar,
    schedule,
    (id) => findExercise(id)?.name,
  )
    .filter((item) => item.reminder && !item.completed)
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );

  for (const s of events) {
    const [h, m] = s.time.split(":").map(Number);
    const when = new Date(`${s.date}T00:00:00`);
    when.setHours(h, m, 0, 0);
    if (when.getTime() <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: s.title,
        body:
          s.kind === "meal"
            ? `${s.mealType ? mealLabel(s.mealType) : "Meal"} time: your planned meal is due now.`
            : s.kind === "workout"
              ? "Time for your workout."
              : "Your planned activity is due now.",
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
        channelId: CHANNEL,
      },
    });
  }

  for (const slot of buildSlots(reminders, wake, sleep)) {
    const hour = Math.floor(slot.minutes / 60);
    const minute = slot.minutes % 60;
    const content = { title: slot.title, body: slot.body };
    if (slot.days.length === 7) {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: CHANNEL,
        },
      });
    } else {
      for (const day of slot.days) {
        await Notifications.scheduleNotificationAsync({
          content,
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: day + 1, // expo: 1 = Sunday
            hour,
            minute,
            channelId: CHANNEL,
          },
        });
      }
    }
  }
}
