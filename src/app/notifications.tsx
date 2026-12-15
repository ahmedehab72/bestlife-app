import { useRouter } from "expo-router";
import {
  Bell,
  CalendarDays,
  Dumbbell,
  LifeBuoy,
  Utensils,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

import {
  Button,
  Card,
  ErrorState,
  Header,
  ListRow,
  Screen,
  Text,
} from "@/components/ui";
import { mealLabel } from "@/features/food/meal-types";
import {
  fetchInbox,
  hrefFor,
  markInboxRead,
  type InboxItem,
} from "@/features/notifications/inbox";
import { plannerEntries } from "@/features/planner/entries";
import { useExerciseLookup } from "@/lib/catalog";
import { formatShortDate, toDateKey } from "@/lib/date";
import { usePrefs } from "@/store/prefs";

const ago = (iso: string) => {
  const h = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 3600000),
  );
  return h < 1 ? "now" : h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

const INBOX_ICON = { support_reply: LifeBuoy } as const;

const PLAN_TYPES = {
  meal: { icon: Utensils, tone: "food", label: "Meal" },
  workout: { icon: Dumbbell, tone: "pink", label: "Workout" },
  activity: { icon: CalendarDays, tone: "sage", label: "Activity" },
} as const;

export default function Notifications() {
  const router = useRouter();
  const calendar = usePrefs((state) => state.calendar);
  const schedule = usePrefs((state) => state.schedule);
  const getExercise = useExerciseLookup();
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const today = toDateKey();
  const plans = plannerEntries(
    calendar,
    schedule,
    (id) => getExercise(id)?.name,
  )
    .filter((entry) => !entry.completed && entry.date >= today)
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );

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
      <View className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <Text variant="h3" className="flex-1">
            Weekly planner
          </Text>
          <Button
            label="Open planner"
            size="sm"
            variant="secondary"
            onPress={() => router.push("/planner")}
          />
        </View>
        {plans.length === 0 ? (
          <Card>
            <Text tone="muted">No upcoming meals, workouts or activities.</Text>
          </Card>
        ) : (
          <Card className="gap-1 py-1">
            {plans.map((plan) => {
              const type = PLAN_TYPES[plan.kind];
              const date =
                plan.date === today ? "Today" : formatShortDate(plan.date);
              const label = plan.mealType
                ? mealLabel(plan.mealType)
                : type.label;
              return (
                <ListRow
                  key={plan.id}
                  icon={type.icon}
                  iconTone={type.tone}
                  title={plan.title}
                  subtitle={`${label} · ${date} at ${plan.time} · Reminder ${plan.reminder ? "on" : "off"}`}
                  onPress={() =>
                    router.push({
                      pathname: "/planner",
                      params: { entryId: plan.id },
                    })
                  }
                />
              );
            })}
          </Card>
        )}
      </View>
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
