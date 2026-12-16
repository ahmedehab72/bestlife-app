import { useLocalSearchParams, useRouter } from "expo-router";
import { Minus, Plus, Trash2 } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { drinkIcon } from "@/components/drink-icons";
import { Button, Card, EmptyState, Header, Icon, Screen, Text, useToast } from "@/components/ui";
import { DRINK_FACTS } from "@/data/drinks";
import { getDrinkType } from "@/lib/catalog";
import { useDailyLog } from "@/store/daily-log";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-2">
      <Text tone="muted">{label}</Text>
      <Text variant="label">{value}</Text>
    </View>
  );
}

export default function DrinkDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const logs = useDailyLog((s) => s.logs);

  const found = Object.values(logs)
    .flatMap((d) => d.drinks.map((drink) => ({ drink, date: d.date })))
    .find((x) => x.drink.id === id);

  if (!found) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={Trash2} title="Drink not found" />
      </Screen>
    );
  }

  const { drink, date } = found;
  const type = getDrinkType(drink.typeId);
  const fallback = DRINK_FACTS[drink.typeId];
  const facts = {
    kcal: type?.kcalPer100ml ?? fallback?.kcal ?? 0,
    sugarG: type?.sugarPer100ml ?? fallback?.sugarG ?? 0,
    tip: type?.tip || fallback?.tip || "",
  };
  const per100 = drink.amountMl / 100;
  const { updateDrink, removeDrink } = useDailyLog.getState();

  const step = (delta: number) => updateDrink(drink.id, Math.max(50, Math.min(3000, drink.amountMl + delta)), date);

  return (
    <Screen
      footer={
        <Button
          label="Delete drink"
          icon={Trash2}
          variant="secondary"
          block
          onPress={() => {
            removeDrink(drink.id, date);
            toast.show({ message: "Drink deleted" });
            router.back();
          }}
        />
      }
    >
      <Header title={type?.name ?? "Drink"} />
      <View className="items-center gap-4 py-6">
        <View className="size-20 items-center justify-center rounded-full bg-water-soft">
          <Icon icon={drinkIcon(type?.icon ?? "Droplet")} size={36} color="water" />
        </View>
        <View className="flex-row items-center gap-5">
          <Pressable accessibilityLabel="Less" onPress={() => step(-50)} className="size-12 items-center justify-center rounded-full border border-line bg-surface">
            <Icon icon={Minus} size={20} />
          </Pressable>
          <Text variant="display">{drink.amountMl}</Text>
          <Pressable accessibilityLabel="More" onPress={() => step(50)} className="size-12 items-center justify-center rounded-full border border-line bg-surface">
            <Icon icon={Plus} size={20} />
          </Pressable>
        </View>
        <Text tone="muted">ml · {new Date(drink.at).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" })}</Text>
      </View>

      <Card className="mb-4">
        <Fact label="Counts as hydration" value={`${Math.round(drink.amountMl * (type?.hydration ?? 1))} ml (${Math.round((type?.hydration ?? 1) * 100)}%)`} />
        <Fact label="Caffeine" value={`${Math.round(per100 * (type?.caffeinePer100ml ?? 0))} mg`} />
        <Fact label="Calories" value={`${Math.round(per100 * facts.kcal)} kcal`} />
        <Fact label="Sugar" value={`${Math.round(per100 * facts.sugarG)} g`} />
      </Card>
      {facts.tip ? (
        <Card tone="water">
          <Text variant="label">Tip</Text>
          <Text variant="bodySm" className="mt-1">
            {facts.tip}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}
