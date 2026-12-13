import { useState } from "react";
import { View } from "react-native";

import { Button, NumPad, SegmentedControl, Text } from "@/components/ui";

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
  /** Extra line under the box, e.g. "≈ 5 ft 7 in". */
  hint?: (base: number) => string | undefined;
  nextLabel: string;
  onNext: () => void;
};

const format = (n: number) => String(Math.round(n * 10) / 10);

/** Layout from the design: unit switch → "88 | Kg" box → Next button → full-width number pad. */
export function NumericStep({ value, onChange, units, unit, onUnitChange, min, max, hint, nextLabel, onNext }: Props) {
  const def = units.find((u) => u.id === unit) ?? units[0];
  const [text, setText] = useState(() => format(def.fromBase(value)));

  const commit = (next: string, d: UnitDef) => {
    setText(next);
    const n = parseFloat(next);
    onChange(Number.isFinite(n) ? d.toBase(n) : 0);
  };

  const onDigit = (k: string) => {
    if (k === ".") {
      if (text.includes(".")) return;
      return commit((text || "0") + ".", def);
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
    <View className="flex-1 gap-5">
      <View className="items-center">
        <SegmentedControl className="w-56" options={units.map((u) => ({ value: u.id, label: u.label.toUpperCase() }))} value={unit} onChange={switchUnit} />
      </View>
      <View className="h-14 items-center justify-center rounded-control border border-forest bg-surface">
        <Text variant="h3">
          {text === "" ? "0" : text} <Text variant="h3" tone="muted">| {def.label[0].toUpperCase() + def.label.slice(1)}</Text>
        </Text>
      </View>
      <Text variant="bodySm" tone={valid || text === "" ? "muted" : "danger"} className="-my-2 text-center">
        {message ?? " "}
      </Text>
      <Button label={nextLabel} block disabled={!valid} onPress={onNext} />
      <View className="flex-1" />
      <NumPad onDigit={onDigit} onBackspace={() => commit(text.slice(0, -1), def)} />
    </View>
  );
}

export const WEIGHT_UNITS: UnitDef[] = [
  { id: "lb", label: "lbs", toBase: (n) => n / 2.20462, fromBase: (n) => n * 2.20462 },
  { id: "kg", label: "kg", toBase: (n) => n, fromBase: (n) => n },
];

export const HEIGHT_UNITS: UnitDef[] = [
  { id: "ft", label: "feet", toBase: (n) => n * 30.48, fromBase: (n) => n / 30.48 },
  { id: "cm", label: "cm", toBase: (n) => n, fromBase: (n) => n },
];

export function feetInches(cm: number) {
  const totalIn = Math.round(cm / 2.54);
  return `${Math.floor(totalIn / 12)} ft ${totalIn % 12} in`;
}
