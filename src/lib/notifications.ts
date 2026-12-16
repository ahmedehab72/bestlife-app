import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

import type { Reminder } from "@/store/settings";
import type { CalendarEntry, ScheduledWorkout } from "@/store/prefs";
import { findExercise } from "@/lib/catalog";
import { mealLabel } from "@/features/food/meal-types";
import { plannerEntries, type PlannerEntry } from "@/features/planner/entries";
import type { ReminderContent, ReminderPlan } from "@/lib/reminder-history";
import { reminderHistoryReady, useReminderHistory } from "@/store/reminder-history";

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

type Slot = ReminderContent & { minutes: number; days: number[] };

/** Calls `fn` when a reminder appears while the app is open. Returns the unsubscribe function. */
export function onReminderShown(fn: () => void): () => void {
  if (!supported) return () => {};
  const sub = Notifications.addNotificationReceivedListener(fn);
  return () => sub.remove();
}

let lastOpened = "";

/** Calls `fn` when the user taps a reminder on the phone, including the tap that started the app. */
export function onReminderOpened(
  fn: (route: string | null, targetId?: string) => void,
): () => void {
  if (!supported) return () => {};
  const handle = (res: Notifications.NotificationResponse | null) => {
    if (!res) return;
    // The tap that starts the app can be reported twice.
    const key = `${res.notification.request.identifier}|${res.notification.date}`;
    if (key === lastOpened) return;
    lastOpened = key;
    const data = res.notification.request.content.data ?? {};
    fn(
      typeof data.route === "string" ? data.route : null,
      typeof data.targetId === "string" ? data.targetId : undefined,
    );
  };
  handle(Notifications.getLastNotificationResponse());
  Notifications.clearLastNotificationResponse();
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}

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
          type: "water",
          route: "water",
          title: "Time for water",
          body: "Have a glass — your body will thank you.",
          minutes: t % (24 * 60),
          days: r.days,
        });
      }
    } else if (r.kind === "workout") {
      slots.push({
        type: "workout",
        route: "exercise",
        title: "Workout time",
        body: "Your workout is waiting. Let's move!",
        minutes: toMinutes(r.time),
        days: r.days,
      });
    } else {
      slots.push({
        type: "meal",
        route: "add-food",
        targetId: r.id, // breakfast / lunch / dinner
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
  const plan = buildPlan(reminders, schedule, wake, sleep, calendar);
  // The in-app Notifications page follows the schedule itself, so it also works on the web and when the
  // phone isn't allowed to show notifications. Save what already fired before the plan is replaced.
  await reminderHistoryReady();
  useReminderHistory.getState().collect();
  useReminderHistory.getState().setPlan(plan);
  if (supported) await schedulePlan(plan);
}

/** Every reminder the user's settings, planner and gym plan ask for. */
function buildPlan(
  reminders: Reminder[],
  schedule: ScheduledWorkout[],
  wake: string,
  sleep: string,
  calendar: PlannerEntry[],
): ReminderPlan {
  const once: ReminderPlan["once"] = [];
  const entries = plannerEntries(
    calendar,
    schedule,
    (id) => findExercise(id)?.name,
  )
    .filter((item) => item.reminder && !item.completed)
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );
  for (const s of entries) {
    const [h, m] = s.time.split(":").map(Number);
    const when = new Date(`${s.date}T00:00:00`);
    when.setHours(h, m, 0, 0);
    if (when.getTime() <= Date.now()) continue;
    once.push({
      type: s.kind,
      title: s.title,
      body:
        s.kind === "meal"
          ? `${s.mealType ? mealLabel(s.mealType) : "Meal"} time: your planned meal is due now.`
          : s.kind === "workout"
            ? "Time for your workout."
            : "Your planned activity is due now.",
      route: s.planSession ? "training" : "planner",
      targetId: s.id,
      at: when.toISOString(),
    });
  }
  return { once, repeating: buildSlots(reminders, wake, sleep) };
}

/** Replaces everything queued on the phone with the plan. */
async function schedulePlan(plan: ReminderPlan): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!(await hasNotificationPermission())) return;
  await ensureChannel();

  const dataOf = (r: ReminderContent) => ({
    route: r.route,
    ...(r.targetId ? { targetId: r.targetId } : {}),
  });

  for (const r of plan.once) {
    const date = new Date(r.at);
    if (date.getTime() <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body, sound: "default", data: dataOf(r) },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: CHANNEL,
      },
    });
  }

  for (const slot of plan.repeating) {
    const hour = Math.floor(slot.minutes / 60);
    const minute = slot.minutes % 60;
    const content = { title: slot.title, body: slot.body, data: dataOf(slot) };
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
