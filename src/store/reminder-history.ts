import { create } from "zustand";
import { persist } from "zustand/middleware";

import { EMPTY_PLAN, firedBetween, mergeFired, type FiredReminder, type ReminderPlan } from "@/lib/reminder-history";

import { persistOptions } from "./storage";

type ReminderHistoryState = {
  /** Reminders whose time has come, newest first. */
  items: FiredReminder[];
  /** What is planned, and the time up to which it was already checked. */
  plan: ReminderPlan;
  checkedAt: string | null;
  /** Everything up to this time counts as read. */
  seenAt: string | null;
  /** Moves reminders that fired since the last check into `items`. Safe to call often. */
  collect: () => void;
  setPlan: (plan: ReminderPlan) => void;
  markSeen: () => void;
};

export const useReminderHistory = create<ReminderHistoryState>()(
  persist(
    (set, get) => ({
      items: [],
      plan: EMPTY_PLAN,
      checkedAt: null,
      seenAt: null,

      collect: () => {
        const { plan, checkedAt, items } = get();
        if (!checkedAt) return;
        const now = new Date();
        const fired = firedBetween(plan, new Date(checkedAt), now);
        if (fired.length) set({ checkedAt: now.toISOString(), items: mergeFired(items, fired, now) });
      },
      setPlan: (plan) => set({ plan, checkedAt: new Date().toISOString() }),
      markSeen: () => set({ seenAt: new Date().toISOString() }),
    }),
    persistOptions("reminder-history"),
  ),
);

export const isUnread = (item: FiredReminder, seenAt: string | null) => !seenAt || item.at > seenAt;

export const useUnreadReminders = () =>
  useReminderHistory((s) => s.items.filter((i) => isUnread(i, s.seenAt)).length);

/** Resolves once the history has loaded from disk (writing earlier would erase it). */
export function reminderHistoryReady(): Promise<void> {
  const { persist: p } = useReminderHistory;
  if (p.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const stop = p.onFinishHydration(() => {
      stop();
      resolve();
    });
  });
}
