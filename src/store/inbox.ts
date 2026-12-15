import { create } from "zustand";
import { persist } from "zustand/middleware";

import { supabase } from "@/lib/supabase";

import { persistOptions } from "./storage";

type InboxState = {
  /** Unread count for the bell badge (not persisted; refreshed from the server). */
  unread: number;
  /** Announcements are shared by everyone, so "seen" is tracked on the device. ISO time. */
  announcementsSeenAt: string | null;
  refresh: () => Promise<void>;
  /** The user opened the inbox: everything up to now counts as read. */
  markAllSeen: () => void;
};

export const useInbox = create<InboxState>()(
  persist(
    (set, get) => ({
      unread: 0,
      announcementsSeenAt: null,

      refresh: async () => {
        // First run on this device: existing announcements are not "new".
        let seenAt = get().announcementsSeenAt;
        if (!seenAt) {
          seenAt = new Date().toISOString();
          set({ announcementsSeenAt: seenAt });
        }
        const [mine, ann] = await Promise.all([
          supabase
            .from("notifications")
            .select("id", { count: "exact", head: true })
            .is("read_at", null),
          supabase
            .from("announcements")
            .select("id", { count: "exact", head: true })
            .eq("active", true)
            .gt("created_at", seenAt),
        ]);
        if (mine.error && ann.error) return; // offline: keep the last known number
        set({
          unread:
            (mine.error ? 0 : (mine.count ?? 0)) +
            (ann.error ? 0 : (ann.count ?? 0)),
        });
      },

      markAllSeen: () =>
        set({ announcementsSeenAt: new Date().toISOString(), unread: 0 }),
    }),
    persistOptions("inbox", {
      partialize: (s) =>
        ({ announcementsSeenAt: s.announcementsSeenAt }) as InboxState,
    }),
  ),
);
