import { Linking, Pressable, View } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";

import { Button, Card, Chip, Header, Icon, Screen, Text, Toggle, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { hasNotificationPermission, requestNotificationPermission, supportsLocalReminders } from "@/lib/notifications";
import { useSettings, type Reminder } from "@/store/settings";
import { useUser } from "@/store/user";

const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad = (n: number) => String(n).padStart(2, "0");

function shiftTime(time: string, deltaMin: number) {
  const [h, m] = time.split(":").map(Number);
  const t = (((h * 60 + m + deltaMin) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

export default function Reminders() {
  const toast = useToast();
  const reminders = useSettings((s) => s.reminders);
  const update = useSettings((s) => s.updateReminder);
  const wake = useUser((s) => s.user?.wakeTime ?? "07:00");
  const sleep = useUser((s) => s.user?.sleepTime ?? "23:00");
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    hasNotificationPermission().then(setAllowed);
  }, []);

  const allow = async () => {
    const ok = await requestNotificationPermission();
    setAllowed(ok);
    if (!ok) {
      toast.show({ message: "Notifications are blocked", actionLabel: "Settings", onAction: () => Linking.openSettings() });
    }
    return ok;
  };

  const toggle = async (r: Reminder, enabled: boolean) => {
    // Without permission the reminder still shows on the Notifications page.
    update(r.id, { enabled });
    if (enabled && !allowed && supportsLocalReminders) await allow();
  };

  const toggleDay = (r: Reminder, day: number) => {
    const days = r.days.includes(day) ? r.days.filter((d) => d !== day) : [...r.days, day].sort();
    if (days.length === 0) return; // keep at least one day
    update(r.id, { days });
  };

  return (
    <Screen className="gap-5">
      <Header title="Reminders" />

      {allowed === false && supportsLocalReminders ? (
        <Card tone="food" className="gap-3">
          <Text variant="label">Notifications are off</Text>
          <Text variant="bodySm">Reminders only show on the Notifications page. Allow notifications to see them on your phone too.</Text>
          <Button label="Allow notifications" size="md" onPress={allow} />
        </Card>
      ) : null}

      {reminders.map((r) => (
        <Card key={r.id} className="gap-4">
          <Toggle checked={r.enabled} onChange={(v) => toggle(r, v)} label={r.label} />
          {r.enabled ? (
            <View className="gap-4">
              {r.kind === "water" ? (
                <View className="gap-2">
                  <Text variant="bodySm" tone="muted">
                    Every {r.everyHours} h, only between {wake} and {sleep}.
                  </Text>
                  <View className="flex-row gap-2">
                    {[1, 2, 3, 4].map((h) => (
                      <Chip key={h} label={`${h} h`} selected={r.everyHours === h} onPress={() => update(r.id, { everyHours: h })} />
                    ))}
                  </View>
                </View>
              ) : (
                <View className="flex-row items-center justify-between">
                  <Text variant="label">Time</Text>
                  <View className="flex-row items-center gap-3">
                    <Pressable hitSlop={6} accessibilityLabel="Earlier" onPress={() => update(r.id, { time: shiftTime(r.time, -15) })} className="size-10 items-center justify-center rounded-full border border-line">
                      <Icon icon={Minus} size={18} />
                    </Pressable>
                    <Text variant="h3" className="w-16 text-center">
                      {r.time}
                    </Text>
                    <Pressable hitSlop={6} accessibilityLabel="Later" onPress={() => update(r.id, { time: shiftTime(r.time, 15) })} className="size-10 items-center justify-center rounded-full border border-line">
                      <Icon icon={Plus} size={18} />
                    </Pressable>
                  </View>
                </View>
              )}
              <View className="flex-row justify-between">
                {DAY_LETTERS.map((d, i) => (
                  <Pressable
                    key={i}
                    accessibilityRole="button"
                    hitSlop={2}
                    accessibilityLabel={DAY_NAMES[i]}
                    accessibilityState={{ selected: r.days.includes(i) }}
                    onPress={() => toggleDay(r, i)}
                    className={cn("size-10 items-center justify-center rounded-full border", r.days.includes(i) ? "border-pink bg-pink" : "border-line bg-background")}
                  >
                    <Text variant="label">{d}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
