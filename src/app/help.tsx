import { ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { Header, Icon, Screen, Text } from "@/components/ui";
import { cn } from "@/lib/cn";

const FAQ = [
  { q: "How are my daily goals calculated?", a: "Calories use the Mifflin-St Jeor formula with your activity level and goal. Water is about 35 ml per kg plus an activity allowance, and grows by 500 ml for every hour you train." },
  { q: "Do coffee and tea count as water?", a: "Partly. Each drink has a hydration factor — water counts 100%, tea 95%, coffee 80%, juice 85% — so your progress reflects how well each one hydrates." },
  { q: "How does the streak work?", a: "A day counts when you reach 80% of your water goal, keep calories within your limit, and either work out or get most of your steps." },
  { q: "Can I change my goals?", a: "Yes. Open Profile → Goals to adjust any target, or Edit profile to recalculate them from your body data." },
  { q: "How do reminders work?", a: "Turn them on in Reminders. Water reminders only fire between your wake-up time and bedtime." },
  { q: "Is my data backed up?", a: "Your data is stored on this device only for now. Cloud sync is planned for a later version." },
];

export default function Help() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Screen className="gap-4">
      <Header title="Help & support" />
      <View className="gap-3">
        {FAQ.map((f, i) => {
          const isOpen = open === i;
          return (
            <Pressable
              key={f.q}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => setOpen(isOpen ? null : i)}
              className="gap-2 rounded-card border border-line bg-surface p-4"
            >
              <View className="flex-row items-center justify-between gap-3">
                <Text variant="label" className="flex-1">
                  {f.q}
                </Text>
                <View className={cn(isOpen && "rotate-180")}>
                  <Icon icon={ChevronDown} size={20} color="muted" />
                </View>
              </View>
              {isOpen ? <Text variant="bodySm" tone="muted">{f.a}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
