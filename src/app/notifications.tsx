import { useRouter } from "expo-router";
import { Bell, LifeBuoy } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { ErrorState, Header, ListRow, Screen, Text } from "@/components/ui";
import {
  fetchInbox,
  hrefFor,
  markInboxRead,
  type InboxItem,
} from "@/features/notifications/inbox";

const ago = (iso: string) => {
  const h = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 3600000),
  );
  return h < 1 ? "now" : h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

const INBOX_ICON = { support_reply: LifeBuoy } as const;

export default function Notifications() {
  const router = useRouter();
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Load the inbox, show what was unread, then mark it all read (so the bell badge clears).
  useEffect(() => {
    let cancelled = false;
    fetchInbox()
      .then((list) => {
        if (cancelled) return;
        setFailed(false);
        setItems(list);
        void markInboxRead();
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <Screen className="gap-5">
      <Header title="Notifications" />
      {items === null ? null : failed ? (
        <ErrorState
          title="Couldn't load updates"
          description="Check your connection and try again."
          onAction={() => {
            setItems(null);
            setAttempt((n) => n + 1);
          }}
        />
      ) : items.length > 0 ? (
        <View className="gap-3">
          <Text variant="h3">Updates</Text>
          {items.map((n) => {
            const href = hrefFor(n.route);
            return (
              <ListRow
                key={n.source + n.id}
                icon={INBOX_ICON[n.type as keyof typeof INBOX_ICON] ?? Bell}
                iconTone="pink"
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
