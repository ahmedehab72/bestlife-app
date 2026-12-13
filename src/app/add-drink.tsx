import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { drinkIcon } from "@/components/drink-icons";
import { Button, Chip, Header, Icon, Input, Screen, Text, useToast } from "@/components/ui";
import { DRINK_PRESETS_ML, DRINK_TYPES, getDrinkType } from "@/data/drinks";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { toDateKey } from "@/lib/date";
import { useDailyLog } from "@/store/daily-log";
import { usePrefs } from "@/store/prefs";
import { useUnits } from "@/store/settings";

const TIME_OFFSETS = [
  { label: "Now", min: 0 },
  { label: "30 min ago", min: 30 },
  { label: "1 h ago", min: 60 },
  { label: "2 h ago", min: 120 },
];

export default function AddDrink() {
  const router = useRouter();
  const toast = useToast();
  const cups = usePrefs((s) => s.cups);
  const { vol } = useUnits();

  const [typeId, setTypeId] = useState("water");
  const [amount, setAmount] = useState(250);
  const [custom, setCustom] = useState("");
  const [offset, setOffset] = useState(0);

  const presets = Array.from(new Set([...DRINK_PRESETS_ML, ...cups.map((c) => c.ml)])).sort((a, b) => a - b);
  const type = getDrinkType(typeId);
  const effective = Math.round(amount * (type?.hydration ?? 1));
  const valid = amount >= 10 && amount <= 3000;

  const add = () => {
    // Don't let "2 h ago" spill into yesterday.
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const at = new Date(Math.max(startOfDay.getTime(), Date.now() - offset * 60_000));

    useDailyLog.getState().addDrink(typeId, amount, toDateKey(), at);
    haptics.success();
    toast.show({
      message: `Added ${vol(amount)} of ${type?.name.toLowerCase() ?? "drink"}`,
      actionLabel: "Undo",
      onAction: () => {
        const drinks = useDailyLog.getState().logs[toDateKey()]?.drinks ?? [];
        const match = drinks.find((d) => d.at === at.toISOString() && d.typeId === typeId);
        if (match) useDailyLog.getState().removeDrink(match.id);
      },
    });
    router.back();
  };

  return (
    <Screen footer={<Button label={`Add ${vol(amount || 0)}`} block disabled={!valid} onPress={add} />} className="gap-6">
      <Header title="Add drink" hideBack right={<Button label="Close" variant="ghost" size="sm" onPress={() => router.back()} />} />

      <View className="gap-3">
        <Text variant="h3">What are you drinking?</Text>
        <View className="flex-row flex-wrap gap-3">
          {DRINK_TYPES.map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityState={{ selected: typeId === t.id }}
              onPress={() => {
                haptics.select();
                setTypeId(t.id);
              }}
              className={cn(
                "w-[22%] grow items-center gap-2 rounded-card border-[1.5px] px-1 py-3",
                typeId === t.id ? "border-forest bg-surface" : "border-line bg-surface",
              )}
            >
              <View className="size-10 items-center justify-center rounded-full bg-water-soft">
                <Icon icon={drinkIcon(t.icon)} size={20} color="water" />
              </View>
              <Text variant="bodySm" numberOfLines={1}>
                {t.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-3">
        <Text variant="h3">How much?</Text>
        <View className="flex-row flex-wrap gap-2">
          {presets.map((ml) => (
            <Chip
              key={ml}
              label={vol(ml)}
              selected={amount === ml && custom === ""}
              onPress={() => {
                setCustom("");
                setAmount(ml);
              }}
            />
          ))}
        </View>
        <Input
          placeholder="Custom amount (ml)"
          value={custom}
          keyboardType="number-pad"
          onChangeText={(t) => {
            const digits = t.replace(/[^0-9]/g, "").slice(0, 4);
            setCustom(digits);
            if (digits) setAmount(Number(digits));
          }}
          error={custom !== "" && !valid ? "Enter 10–3000 ml" : undefined}
        />
        <Text variant="bodySm" tone="muted">
          Counts as {vol(effective)} of hydration ({Math.round((type?.hydration ?? 1) * 100)}%).
        </Text>
      </View>

      <View className="gap-3">
        <Text variant="h3">When?</Text>
        <View className="flex-row flex-wrap gap-2">
          {TIME_OFFSETS.map((o) => (
            <Chip key={o.min} label={o.label} selected={offset === o.min} onPress={() => setOffset(o.min)} />
          ))}
        </View>
      </View>
    </Screen>
  );
}
