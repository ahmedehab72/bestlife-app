import { Bell, BellRing } from "lucide-react-native";
import { View } from "react-native";

import { EmptyState, Header, ListRow, Screen, Text } from "@/components/ui";
import { NOTIFICATIONS } from "@/data/notifications";

const when = (h: number) => (h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`);

export default function Notifications() {
  const today = NOTIFICATIONS.filter((n) => n.hoursAgo < 24);
  const earlier = NOTIFICATIONS.filter((n) => n.hoursAgo >= 24);

  return (
    <Screen className="gap-5">
      <Header title="Notifications" />
      {NOTIFICATIONS.length === 0 ? (
        <EmptyState icon={BellRing} title="You're all caught up" />
      ) : (
        <>
          <Section title="Today" items={today} />
          <Section title="Earlier" items={earlier} />
        </>
      )}
    </Screen>
  );

  function Section({ title, items }: { title: string; items: typeof NOTIFICATIONS }) {
    if (items.length === 0) return null;
    return (
      <View className="gap-3">
        <Text variant="h3">{title}</Text>
        {items.map((n) => (
          <ListRow key={n.id} icon={Bell} iconTone="pink" title={n.title} subtitle={n.body} value={when(n.hoursAgo)} />
        ))}
      </View>
    );
  }
}
