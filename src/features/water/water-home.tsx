import { useRouter } from "expo-router";
import { Droplet, Plus } from "lucide-react-native";
import { View } from "react-native";

import { drinkIcon } from "@/components/drink-icons";
import { SwipeRow } from "@/components/swipe-row";
import { Button, Card, ListRow, ProgressBar, QuickAddTile, Text, useToast } from "@/components/ui";
import { CAFFEINE_LIMIT_MG } from "@/data/drinks";
import { getDrinkType } from "@/lib/catalog";
import { toDateKey } from "@/lib/date";
import { useDailyLog } from "@/store/daily-log";
import { usePrefs } from "@/store/prefs";
import { useUnits } from "@/store/settings";
import { useTodaySummary } from "@/store/selectors";

import { WaterGlass } from "./water-glass";
import { WeekCard } from "./week-card";

export const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function WaterHome() {
  const router = useRouter();
  const toast = useToast();
  const { vol } = useUnits();
  const { day, totals, goals, progress } = useTodaySummary();
  const cups = usePrefs((s) => s.cups);
  const removeDrink = useDailyLog((s) => s.removeDrink);

  if (!goals || !progress) return null;

  const addWater = (ml: number) => {
    useDailyLog.getState().addDrink("water", ml);
    toast.show({
      message: `Added ${vol(ml)} of water`,
      actionLabel: "Undo",
      onAction: () => {
        const drinks = useDailyLog.getState().logs[toDateKey()]?.drinks ?? [];
        const last = drinks[drinks.length - 1];
        if (last) useDailyLog.getState().removeDrink(last.id);
      },
    });
  };

  const undoableDelete = (id: string) => {
    const drink = day.drinks.find((d) => d.id === id);
    removeDrink(id);
    if (!drink) return;
    toast.show({
      message: "Drink removed",
      actionLabel: "Undo",
      onAction: () => useDailyLog.getState().addDrink(drink.typeId, drink.amountMl, toDateKey(), new Date(drink.at)),
    });
  };

  const drinks = [...day.drinks].sort((a, b) => b.at.localeCompare(a.at));
  const caffeineRatio = totals.caffeineMg / CAFFEINE_LIMIT_MG;

  return (
    <View className="gap-6">
      <WaterGlass progress={progress.water} ml={totals.hydrationMl} goal={goals.waterMl} />
      {totals.waterMl !== totals.hydrationMl ? (
        <Text variant="bodySm" tone="muted" className="-mt-3 text-center">
          You drank {vol(totals.waterMl)} — {vol(totals.hydrationMl)} counts toward hydration.
        </Text>
      ) : null}

      <View className="gap-3">
        <Text variant="h3">Quick add</Text>
        <View className="flex-row gap-3">
          {cups.slice(0, 3).map((c) => (
            <QuickAddTile key={c.id} icon={Droplet} label={vol(c.ml)} caption={c.name} onPress={() => addWater(c.ml)} />
          ))}
        </View>
        <Button label="Add drink" icon={Plus} block onPress={() => router.push("/add-drink")} />
        <View className="flex-row gap-3">
          <Button label="My cups" variant="secondary" size="md" className="flex-1" onPress={() => router.push("/my-cups")} />
          <Button label="Drink log" variant="secondary" size="md" className="flex-1" onPress={() => router.push("/drink-log")} />
        </View>
      </View>

      <WeekCard />

      {totals.caffeineMg > 0 ? (
        <Card className="gap-2">
          <View className="flex-row justify-between">
            <Text variant="label">Caffeine</Text>
            <Text variant="label" tone={caffeineRatio > 1 ? "danger" : "muted"}>
              {totals.caffeineMg} / {CAFFEINE_LIMIT_MG} mg
            </Text>
          </View>
          <ProgressBar progress={Math.min(1, caffeineRatio)} color={caffeineRatio > 1 ? "pink" : "food"} />
          {caffeineRatio > 1 ? (
            <Text variant="bodySm" tone="danger">
              Over the recommended daily limit.
            </Text>
          ) : null}
        </Card>
      ) : null}

      <View className="gap-3">
        <Text variant="h3">Today&apos;s drinks</Text>
        {drinks.length === 0 ? (
          <Text tone="muted">Nothing yet — tap a cup above.</Text>
        ) : (
          drinks.map((d) => {
            const type = getDrinkType(d.typeId);
            return (
              <SwipeRow key={d.id} onDelete={() => undoableDelete(d.id)}>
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
          })
        )}
      </View>
    </View>
  );
}
