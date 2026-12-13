export type WeightUnit = "kg" | "lb";
export type VolumeUnit = "ml" | "oz";

const ML_PER_OZ = 29.5735;
const LB_PER_KG = 2.20462;

const round1 = (n: number) => Math.round(n * 10) / 10;

export const mlToUnit = (ml: number, unit: VolumeUnit) => (unit === "oz" ? Math.round(ml / ML_PER_OZ) : Math.round(ml));
export const unitToMl = (v: number, unit: VolumeUnit) => (unit === "oz" ? Math.round(v * ML_PER_OZ) : Math.round(v));
export const kgToUnit = (kg: number, unit: WeightUnit) => round1(unit === "lb" ? kg * LB_PER_KG : kg);
export const unitToKg = (v: number, unit: WeightUnit) => (unit === "lb" ? v / LB_PER_KG : v);

/** "1,250 ml" or "42 oz". */
export const formatVolume = (ml: number, unit: VolumeUnit) => `${mlToUnit(ml, unit).toLocaleString("en-US")} ${unit}`;
/** "62 kg" or "136.7 lb". */
export const formatWeight = (kg: number, unit: WeightUnit) => `${kgToUnit(kg, unit)} ${unit}`;
