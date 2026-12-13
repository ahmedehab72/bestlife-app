import { useState } from "react";
import { View } from "react-native";

import { NumPad, SegmentedControl, Text } from "@/components/ui";

export type UnitDef = {
  id: string;
  label: string;
  /** Convert a value in this unit to the canonical metric unit. */
  toBase: (n: number) => number;
  fromBase: (n: number) => number;
};

type Props = {
  /** Canonical metric value (kg / cm). */
  value: number;
  onChange: (base: number) => void;
  units: readonly UnitDef[];
  unit: string;
  onUnitChange: (id: string) => void;
  /** Allowed range, in the canonical unit. */
  min: number;
  max: number;
  /** Extra line under the number, e.g. "≈ 5 ft 7 in". */
  hint?: (base: number) => string | undefined;
};

const format = (n: number) => String(Math.round(n * 10) / 10);

/** Big number + unit switch + NumPad. The draft always stores the metric value. */
export function NumericStep({ value, onChange, units, unit, onUnitChange, min, max, hint }: Props) {
  const def = units.find((u) => u.id === unit) ?? units[0];
  const [text, setText] = useState(() => format(def.fromBase(value)));

  const commit = (next: string, d: UnitDef) => {
    setText(next);
    const n = parseFloat(next);
    onChange(Number.isFinite(n) ? d.toBase(n) : 0);
  };

  const onDigit = (k: string) => {
    if (k === ".") {
      if (text.includes(".") || text === "") return commit("0.", def);
      return commit(text + ".", def);
    }
    if (text === "0") return commit(k, def);
    if (text.length >= 5) return;
    const dot = text.indexOf(".");
    if (dot !== -1 && text.length - dot > 1) return; // one decimal place
    commit(text + k, def);
  };

  const switchUnit = (id: string) => {
    const next = units.find((u) => u.id === id);
    if (!next) return;
    onUnitChange(id);
    setText(format(next.fromBase(value)));
  };

  const valid = value >= min && value <= max;
  const message = text === "" ? undefined : valid ? hint?.(value) : `Enter a value between ${format(def.fromBase(min))} and ${format(def.fromBase(max))} ${def.label}`;

  return (
    <View className="flex-1 gap-6">
      <SegmentedControl options={units.map((u) => ({ value: u.id, label: u.label }))} value={unit} onChange={switchUnit} />
      <View className="items-center gap-1 py-2">
        <View className="flex-row items-baseline gap-2">
          <Text variant="display">{text === "" ? "0" : text}</Text>
          <Text variant="h3" tone="muted">
            {def.label}
          </Text>
        </View>
        <Text variant="bodySm" tone={valid || text === "" ? "muted" : "danger"}>
          {message ?? " "}
        </Text>
      </View>
      <View className="flex-1" />
      <NumPad onDigit={onDigit} onBackspace={() => commit(text.slice(0, -1), def)} />
    </View>
  );
}

export const WEIGHT_UNITS: UnitDef[] = [
  { id: "kg", label: "kg", toBase: (n) => n, fromBase: (n) => n },
  { id: "lb", label: "lb", toBase: (n) => n / 2.20462, fromBase: (n) => n * 2.20462 },
];

export const HEIGHT_UNITS: UnitDef[] = [
  { id: "cm", label: "cm", toBase: (n) => n, fromBase: (n) => n },
  { id: "ft", label: "ft", toBase: (n) => n * 30.48, fromBase: (n) => n / 30.48 },
];

export function feetInches(cm: number) {
  const totalIn = Math.round(cm / 2.54);
  return `${Math.floor(totalIn / 12)} ft ${totalIn % 12} in`;
}
