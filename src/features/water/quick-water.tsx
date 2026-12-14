import { useRouter } from "expo-router";
import { Droplet, Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { create } from "zustand";

import { BottomSheet, Button, Chip, Icon, ProgressBar, ProgressRing, Text, useToast } from "@/components/ui";
import { haptics } from "@/lib/haptics";
import { toDateKey } from "@/lib/date";
import { useDailyLog } from "@/store/daily-log";
import { usePrefs } from "@/store/prefs";
import { useTodaySummary } from "@/store/selectors";
import { useUnits } from "@/store/settings";

type SheetState = { open: boolean; setOpen: (open: boolean) => void };
/** Open/closed state of the quick-water sheet (the Navbar button opens it from any tab). */
export const useQuickWater = create<SheetState>((set) => ({ open: false, setOpen: (open) => set({ open }) }));

const PRESETS = [150, 250, 330, 500];

/** Round Navbar button: water ring with today's percentage. Tap to add a drink. */
export function WaterNavButton() {
  const { progress } = useTodaySummary();
  const pct = Math.round((progress?.water ?? 0) * 100);
  return (
    <View style={{ alignSelf: "flex-start", width: 60 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add water. ${pct}% of today's goal`}
        onPress={() => {
          haptics.tap();
          useQuickWater.getState().setOpen(true);
        }}
        className="size-[60px] items-center justify-center rounded-full bg-water-soft active:opacity-90"
      >
        <ProgressRing size={54} strokeWidth={5} rings={[{ progress: progress?.water ?? 0, color: "water" }]}>
          <View className="items-center">
            <Icon icon={Droplet} size={12} color="forest" />
            <Text variant="caption" className="normal-case tracking-normal">
              {pct}%
            </Text>
          </View>
        </ProgressRing>
      </Pressable>
    </View>
  );
}

/** Bottom sheet: today's water %, quick amounts and a custom amount. Mounted once in the tabs layout. */
export function QuickWaterSheet() {
  const open = useQuickWater((s) => s.open);
  const setOpen = useQuickWater((s) => s.setOpen);
  const router = useRouter();
  const toast = useToast();
  const { vol } = useUnits();
  const { totals, goals, progress } = useTodaySummary();
  const cups = usePrefs((s) => s.cups);
  const [custom, setCustom] = useState(200);

  if (!goals || !progress) return null;
  const pct = Math.round(progress.water * 100);
  const presets = Array.from(new Set([...PRESETS, ...cups.map((c) => c.ml)])).sort((a, b) => a - b).slice(0, 6);

  const add = (ml: number) => {
    useDailyLog.getState().addDrink("water", ml);
    haptics.success();
    toast.show({
      message: `Added ${vol(ml)} of water`,
      actionLabel: "Undo",
      onAction: () => {
        const drinks = useDailyLog.getState().logs[toDateKey()]?.drinks ?? [];
        const last = drinks[drinks.length - 1];
        if (last) useDailyLog.getState().removeDrink(last.id);
      },
    });
    setOpen(false);
  };

  return (
    <BottomSheet visible={open} onClose={() => setOpen(false)} title="Water today">
      <View className="gap-5 pb-2">
        <View className="gap-2">
          <View className="flex-row items-end justify-between">
            <Text variant="number">{pct}%</Text>
            <Text variant="label" tone="muted">
              {vol(totals.hydrationMl)} / {vol(goals.waterMl)}
            </Text>
          </View>
          <ProgressBar progress={progress.water} color="water" />
        </View>

        <View className="flex-row flex-wrap gap-2">
          {presets.map((ml) => (
            <Chip key={ml} label={`+ ${vol(ml)}`} onPress={() => add(ml)} />
          ))}
        </View>

        <View className="flex-row items-center justify-between rounded-card border border-line bg-surface p-3">
          <Pressable accessibilityLabel="Less" onPress={() => setCustom((c) => Math.max(25, c - 25))} className="size-11 items-center justify-center rounded-full border border-line">
            <Icon icon={Minus} size={20} />
          </Pressable>
          <View className="items-center">
            <Text variant="h2">{vol(custom)}</Text>
            <Text variant="caption" tone="muted">
              Custom amount
            </Text>
          </View>
          <Pressable accessibilityLabel="More" onPress={() => setCustom((c) => Math.min(2000, c + 25))} className="size-11 items-center justify-center rounded-full border border-line">
            <Icon icon={Plus} size={20} />
          </Pressable>
        </View>
        <Button label={`Add ${vol(custom)}`} icon={Droplet} block onPress={() => add(custom)} />
        <Button
          label="Other drinks & history"
          variant="ghost"
          onPress={() => {
            setOpen(false);
            router.push("/water");
          }}
        />
      </View>
    </BottomSheet>
  );
}
