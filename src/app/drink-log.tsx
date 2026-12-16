import { useRouter } from "expo-router";
import { GlassWater } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { drinkIcon } from "@/components/drink-icons";
import { SwipeRow } from "@/components/swipe-row";
import { Card, Chip, EmptyState, Header, ListRow, Screen, Text, useToast } from "@/components/ui";
import { getDrinkType } from "@/lib/catalog";
import { timeLabel } from "@/features/water/water-home";
import { cn } from "@/lib/cn";
import { useDailyLog } from "@/store/daily-log";
import { useDayLog } from "@/store/selectors";
import { useUnits } from "@/store/settings";

const MIX_COLORS = ["bg-water", "bg-sage", "bg-food", "bg-pink", "bg-forest"];

export default function DrinkLog() {
  const router = useRouter();
  const toast = useToast();
  const day = useDayLog();
  const { vol } = useUnits();
  const removeDrink = useDailyLog((s) => s.removeDrink);
  const addDrink = useDailyLog((s) => s.addDrink);
  const [filter, setFilter] = useState<string | null>(null);

  const byType = new Map<string, number>();
  for (const d of day.drinks) byType.set(d.typeId, (byType.get(d.typeId) ?? 0) + d.amountMl);
  const mix = [...byType.entries()].sort((a, b) => b[1] - a[1]);
  const total = mix.reduce((s, [, ml]) => s + ml, 0);

  const drinks = day.drinks.filter((d) => !filter || d.typeId === filter).sort((a, b) => b.at.localeCompare(a.at));

  return (
    <Screen className="gap-5">
      <Header title="Drink log" />
      {day.drinks.length === 0 ? (
        <EmptyState icon={GlassWater} title="No drinks yet today" />
      ) : (
        <>
          <Card className="gap-3">
            <Text variant="label">Today&apos;s mix</Text>
            <View className="h-3 flex-row overflow-hidden rounded-full bg-line">
              {mix.map(([id, ml], i) => (
                <View key={id} style={{ flex: ml / total }} className={MIX_COLORS[i % MIX_COLORS.length]} />
              ))}
            </View>
            <View className="gap-1.5">
              {mix.map(([id, ml], i) => (
                <View key={id} className="flex-row items-center gap-2">
                  <View className={cn("size-3 rounded-full", MIX_COLORS[i % MIX_COLORS.length])} />
                  <Text variant="bodySm" className="flex-1">
                    {getDrinkType(id)?.name}
                  </Text>
                  <Text variant="bodySm" tone="muted">
                    {vol(ml)} · {Math.round((ml / total) * 100)}%
                  </Text>
                </View>
              ))}
            </View>
          </Card>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
            <Chip label="All" selected={filter === null} onPress={() => setFilter(null)} />
            {mix.map(([id]) => (
              <Chip key={id} label={getDrinkType(id)?.name ?? id} selected={filter === id} onPress={() => setFilter(id)} />
            ))}
          </ScrollView>

          <View className="gap-2">
            {drinks.map((d) => {
              const type = getDrinkType(d.typeId);
              return (
                <SwipeRow key={d.id} onDelete={() => {
                  removeDrink(d.id);
                  toast.show({ message: "Drink removed", actionLabel: "Undo", onAction: () => addDrink(d.typeId, d.amountMl, undefined, new Date(d.at)) });
                }}>
                  <ListRow
                    icon={drinkIcon(type?.icon ?? "Droplet")}
                    iconTone="water"
                    title={type?.name ?? "Drink"}
                    subtitle={timeLabel(d.at)}
                    value={vol(d.amountMl)}
                    onPress={() => router.push({ pathname: "/drink/[id]", params: { id: d.id } })}
                  />
                </SwipeRow>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}
