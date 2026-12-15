import { supabase } from "@/lib/supabase";

/** Chat messages are kept this long (the server deletes older ones too). */
export const CHAT_RETENTION_DAYS = 3;
export const PAGE_SIZE = 20;

export type StoredMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};
/** Position of the oldest loaded message; the next page continues before it. */
export type HistoryCursor = { createdAt: string; id: string };

export type HistoryPage = {
  messages: StoredMessage[];
  hasMore: boolean;
  cursor: HistoryCursor | null;
};

/**
 * One page of saved messages, newest page first, returned oldest -> newest for display.
 * Keyset pagination on (created_at, id): new messages arriving meanwhile can't shift the pages.
 */
export async function fetchHistory(
  before?: HistoryCursor | null,
): Promise<HistoryPage> {
  const since = new Date(
    Date.now() - CHAT_RETENTION_DAYS * 86_400_000,
  ).toISOString();
  let q = supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(PAGE_SIZE + 1); // one extra row tells us if there is another page
  if (before) {
    q = q.or(
      `created_at.lt.${before.createdAt},and(created_at.eq.${before.createdAt},id.lt.${before.id})`,
    );
  }
  const { data, error } = await q;
  if (error) throw error;

  const rows = data ?? [];
  const page = rows.slice(0, PAGE_SIZE);
  const last = page[page.length - 1];
  const messages = page
    .map((r) => ({
      id: r.id as string,
      role: r.role as "user" | "assistant",
      content: String(r.content),
      createdAt: r.created_at as string,
    }))
    // Oldest first; if a pair shares a timestamp (older rows), the user's message comes first.
    .sort(
      (a, b) =>
        a.createdAt.localeCompare(b.createdAt) ||
        (a.role === b.role ? 0 : a.role === "user" ? -1 : 1),
    );
  return {
    messages,
    hasMore: rows.length > PAGE_SIZE,
    cursor: last
      ? { createdAt: last.created_at as string, id: last.id as string }
      : (before ?? null),
  };
}

/** Deletes all of this user's saved chat messages ("new chat"). */
export async function clearHistory(): Promise<void> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const { error } = await supabase
    .from("chat_messages")
    .delete()
    .eq("user_id", data.user.id);
  if (error) throw error;
}

/** What to show for a saved message (photos aren't kept, only a marker). */
export function displayText(content: string): string {
  if (!content.startsWith("[photo]")) return content;
  const rest = content.slice(7).trim();
  return !rest || rest.startsWith("What is in this photo")
    ? "📷 Meal photo"
    : `📷 ${rest}`;
}
