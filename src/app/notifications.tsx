import { Bell, BellRing } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { EmptyState, ErrorState, Header, ListRow, Screen, Text } from "@/components/ui";
import { supabase } from "@/lib/supabase";

type Announcement = { id: string; title: string; body: string; created_at: string };

const ago = (iso: string) => {
  const h = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3600000));
  return h < 1 ? "now" : h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

/** News and updates posted by the BestLife team (from the admin dashboard). */
export default function Notifications() {
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("announcements")
      .select("id, title, body, created_at")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (cancelled) return;
        setFailed(!!error);
        setItems(error ? [] : (data as Announcement[]));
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
      ) : items.length === 0 ? (
        <EmptyState icon={BellRing} title="You're all caught up" description="News from the BestLife team shows up here." />
      ) : (
        <View className="gap-3">
          <Text variant="h3">Updates</Text>
          {items.map((n) => (
            <ListRow key={n.id} icon={Bell} iconTone="pink" title={n.title} subtitle={n.body} value={ago(n.created_at)} />
          ))}
        </View>
      )}
    </Screen>
  );
}
