import type { Href } from "expo-router";

import { supabase } from "@/lib/supabase";
import type { FiredReminder } from "@/lib/reminder-history";
import { useInbox } from "@/store/inbox";
import { isUnread } from "@/store/reminder-history";

export type InboxItem = {
  id: string;
  source: "user" | "announcement" | "reminder";
  type: string;
  title: string;
  body: string;
  route: string | null;
  /** What to open on that screen (reminders only). */
  targetId?: string;
  createdAt: string;
  unread: boolean;
};

/** Screens a notification may open (the database only allows these route names). */
const ROUTE_HREF: Record<string, Href> = {
  help: "/help",
  chat: "/chat",
  dashboard: "/dashboard",
  water: "/water",
  "add-food": "/add-food",
  "add-drink": "/add-drink",
  planner: "/planner",
  progress: "/progress",
  goals: "/goals",
  "meal-plans": "/meal-plans",
  exercise: "/exercise",
  streak: "/streak",
};

export function hrefFor(route: string | null, targetId?: string): Href | null {
  if (!route) return null;
  if (targetId) {
    if (route === "training")
      return { pathname: "/training/day/[id]", params: { id: targetId } };
    if (route === "planner")
      return { pathname: "/planner", params: { entryId: targetId } };
    // Meal reminders ("Log lunch") open My meals on that meal type.
    if (route === "add-food") return { pathname: "/meal-plans", params: { type: targetId } };
  }
  return ROUTE_HREF[route] ?? null;
}

/** Past reminders as inbox rows. */
export const reminderItems = (
  fired: FiredReminder[],
  seenAt: string | null,
): InboxItem[] =>
  fired.map((r) => ({
    id: r.id,
    source: "reminder",
    type: r.type,
    title: r.title,
    body: r.body,
    route: r.route,
    targetId: r.targetId,
    createdAt: r.at,
    unread: isUnread(r, seenAt),
  }));

/** Personal notifications + announcements, newest first. Throws if the server can't be reached. */
export async function fetchInbox(): Promise<InboxItem[]> {
  const seenAt =
    useInbox.getState().announcementsSeenAt ?? new Date().toISOString();
  const [mine, ann] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, type, title, body, route, read_at, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("announcements")
      .select("id, title, body, created_at")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);
  // Announcements alone are still worth showing (e.g. before the notifications table exists); fail only if both fail.
  if (mine.error && ann.error) throw ann.error;

  const personal: InboxItem[] = (mine.error ? [] : (mine.data ?? [])).map(
    (n) => ({
      id: n.id,
      source: "user",
      type: n.type,
      title: n.title,
      body: n.body,
      route: n.route,
      createdAt: n.created_at,
      unread: n.read_at === null,
    }),
  );
  const announcements: InboxItem[] = (ann.error ? [] : (ann.data ?? [])).map(
    (a) => ({
      id: a.id,
      source: "announcement",
      type: "announcement",
      title: a.title,
      body: a.body,
      route: null,
      createdAt: a.created_at,
      unread: a.created_at > seenAt,
    }),
  );
  return [...personal, ...announcements].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

/** Marks everything as read on the server and on this device. */
export async function markInboxRead(): Promise<void> {
  useInbox.getState().markAllSeen();
  await supabase.rpc("mark_notifications_read");
}
