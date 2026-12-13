import { useState } from "react";
import { View, useWindowDimensions } from "react-native";

import { Button, Card, Header, Input, ProgressBar, Screen, Text, useToast } from "@/components/ui";
import { WeightChart } from "@/features/progress/weight-chart";
import { kgToUnit, unitToKg } from "@/lib/units";
import { usePrefs } from "@/store/prefs";
import { useUnits } from "@/store/settings";
import { useUser } from "@/store/user";

export default function Weight() {
  const { width } = useWindowDimensions();
  const toast = useToast();
  const user = useUser((s) => s.user);
  const weightLog = usePrefs((s) => s.weightLog);
  const { weightUnit, weight } = useUnits();
  const [text, setText] = useState("");

  if (!user) return null;

  const current = weightLog.length ? weightLog[weightLog.length - 1].kg : user.weightKg;
  const start = weightLog.length ? weightLog[0].kg : user.weightKg;
  const target = user.targetWeightKg;
  // 0 → 1 from the first recorded weight to the target.
  const total = Math.abs(start - target);
  const done = total === 0 ? 1 : Math.min(1, Math.max(0, 1 - Math.abs(current - target) / total));
  const series = (weightLog.length ? weightLog.map((w) => w.kg) : [user.weightKg]).map((kg) => kgToUnit(kg, weightUnit));

  const entered = parseFloat(text);
  const valid = Number.isFinite(entered) && unitToKg(entered, weightUnit) >= 30 && unitToKg(entered, weightUnit) <= 300;

  const log = () => {
    const kg = Math.round(unitToKg(entered, weightUnit) * 10) / 10;
    usePrefs.getState().logWeight(kg);
    useUser.getState().updateUser({ weightKg: kg });
    setText("");
    toast.show({ message: "Weight logged" });
  };

  return (
    <Screen className="gap-6">
      <Header title="Weight" />
      <Card tone="dark" className="gap-4 p-5">
        <View className="flex-row items-end justify-between">
          <View>
            <Text variant="caption" className="text-surface/70">
              Current
            </Text>
            <Text variant="h1" tone="inverse">
              {weight(current)}
            </Text>
          </View>
          <View className="items-end">
            <Text variant="caption" className="text-surface/70">
              Target
            </Text>
            <Text variant="h2" tone="inverse">
              {weight(target)}
            </Text>
          </View>
        </View>
        <ProgressBar progress={done} color="pink" />
        <Text variant="bodySm" className="text-surface/70">
          {Math.abs(current - target) < 0.05 ? "You're at your target!" : `${weight(Math.abs(current - target))} to go`}
        </Text>
      </Card>

      <Card>
        <WeightChart values={series.map((v) => unitToKg(v, weightUnit))} target={target} width={width - 40 - 32} />
      </Card>

      <View className="gap-3">
        <Input
          label={`Log today's weight (${weightUnit})`}
          placeholder={String(kgToUnit(current, weightUnit))}
          keyboardType="decimal-pad"
          value={text}
          onChangeText={(t) => setText(t.replace(/[^0-9.]/g, "").slice(0, 6))}
        />
        <Button label="Save weight" block disabled={!valid} onPress={log} />
        <Text variant="bodySm" tone="muted">
          Goals aren&apos;t recalculated automatically — update them from Edit profile if your weight changed a lot.
        </Text>
      </View>
    </Screen>
  );
}
