import { create } from "zustand";
import { persist } from "zustand/middleware";

import { formatVolume, formatWeight, mlToUnit, type VolumeUnit, type WeightUnit } from "@/lib/units";

import { persistOptions } from "./storage";

export type ReminderKind = "water" | "workout" | "meal";

export type Reminder = {
  id: string;
  kind: ReminderKind;
  label: string;
  /** "HH:mm" — unused for water, which repeats between wake-up and bedtime. */
  time: string;
  /** 0 = Sunday … 6 = Saturday */
  days: number[];
  enabled: boolean;
  /** Water only: hours between reminders. */
  everyHours?: number;
};

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

const DEFAULT_REMINDERS: Reminder[] = [
  { id: "water", kind: "water", label: "Drink water", time: "", days: ALL_DAYS, enabled: false, everyHours: 2 },
  { id: "workout", kind: "workout", label: "Workout time", time: "18:00", days: [1, 3, 5], enabled: false },
  { id: "breakfast", kind: "meal", label: "Log breakfast", time: "08:30", days: ALL_DAYS, enabled: false },
  { id: "lunch", kind: "meal", label: "Log lunch", time: "14:00", days: ALL_DAYS, enabled: false },
  { id: "dinner", kind: "meal", label: "Log dinner", time: "20:00", days: ALL_DAYS, enabled: false },
];

type SettingsState = {
  weightUnit: WeightUnit;
  volumeUnit: VolumeUnit;
  setWeightUnit: (u: WeightUnit) => void;
  setVolumeUnit: (u: VolumeUnit) => void;

  reminders: Reminder[];
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  /** Turn on the water reminder (used when the user allows notifications). */
  enableDefaultReminders: () => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      weightUnit: "kg",
      volumeUnit: "ml",
      setWeightUnit: (weightUnit) => set({ weightUnit }),
      setVolumeUnit: (volumeUnit) => set({ volumeUnit }),

      reminders: DEFAULT_REMINDERS,
      updateReminder: (id, patch) =>
        set((s) => ({ reminders: s.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      enableDefaultReminders: () =>
        set((s) => ({ reminders: s.reminders.map((r) => (r.id === "water" ? { ...r, enabled: true } : r)) })),
    }),
    persistOptions("settings"),
  ),
);

/** Formatters that follow the user's unit settings. */
export function useUnits() {
  const weightUnit = useSettings((s) => s.weightUnit);
  const volumeUnit = useSettings((s) => s.volumeUnit);
  return {
    weightUnit,
    volumeUnit,
    /** "250 ml" / "8 oz" */
    vol: (ml: number) => formatVolume(ml, volumeUnit),
    /** number only, in the chosen unit */
    volNum: (ml: number) => mlToUnit(ml, volumeUnit),
    weight: (kg: number) => formatWeight(kg, weightUnit),
  };
}
