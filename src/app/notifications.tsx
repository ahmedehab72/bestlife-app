import { useRouter } from "expo-router";
import { Bell, CalendarDays, Droplets, Dumbbell, LifeBuoy, Utensils } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import { ErrorState, Header, ListRow, Screen, Text } from "@/components/ui";
import {
  fetchInbox,
  hrefFor,
  markInboxRead,
  reminderItems,
  type InboxItem,
} from "@/features/notifications/inbox";
import { useReminderHistory } from "@/store/reminder-history";

const ago = (iso: string) => {
  const h = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 3600000),
  );
  return h < 1 ? "now" : h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

const INBOX_ICON = {
  support_reply: { icon: LifeBuoy, tone: "pink" },
  water: { icon: Droplets, tone: "water" },
  meal: { icon: Utensils, tone: "food" },
  workout: { icon: Dumbbell, tone: "sage" },
  activity: { icon: CalendarDays, tone: "sage" },
} as const;
const DEFAULT_ICON = { icon: Bell, tone: "pink" } as const;

export default function Notifications() {
  const router = useRouter();
  const [serverItems, setServerItems] = useState<InboxItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Load the inbox, show what was unread, then mark it all read (so the bell badge clears).
  useEffect(() => {
    let cancelled = false;
    fetchInbox()
      .then((list) => {
        if (cancelled) return;
        setFailed(false);
        setServerItems(list);
        void markInboxRead();
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setServerItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // Reminders are kept on the device, so they show right away and without internet. "Unread" is judged by when the
  // screen was opened, so the dots stay visible while the user is reading.
  const fired = useReminderHistory((s) => s.items);
  const [seenAt] = useState(() => useReminderHistory.getState().seenAt);
  useEffect(() => {
    useReminderHistory.getState().markSeen();
  }, [fired]);

  const items = useMemo(
    () =>
      [...reminderItems(fired, seenAt), ...(serverItems ?? [])].sort((a, b) =>
        // Different sources write the time differently ("Z" vs "+00:00"), so compare real times.
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [fired, seenAt, serverItems],
  );

  return (
    <Screen className="gap-5">
      <Header title="Notifications" />
      {failed ? (
        <ErrorState
          title="Couldn't load updates"
          description="Check your connection and try again."
          onAction={() => {
            setServerItems(null);
            setAttempt((n) => n + 1);
          }}
        />
      ) : null}
      {items.length > 0 ? (
        <View className="gap-3">
          <Text variant="h3">Updates</Text>
          {items.map((n) => {
            const href = hrefFor(n.route, n.targetId);
            const look = INBOX_ICON[n.type as keyof typeof INBOX_ICON] ?? DEFAULT_ICON;
            return (
              <ListRow
                key={n.source + n.id}
                icon={look.icon}
                iconTone={look.tone}
                title={n.unread ? `● ${n.title}` : n.title}
                subtitle={n.body}
                value={ago(n.createdAt)}
                onPress={href ? () => router.push(href) : undefined}
              />
            );
          })}
        </View>
      ) : null}
    </Screen>
  );
}
