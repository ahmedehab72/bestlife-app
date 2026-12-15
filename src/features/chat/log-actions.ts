import { getDrinkType } from "@/lib/catalog";
import { useDailyLog } from "@/store/daily-log";
import { useMyFood } from "@/store/my-food";
import type { MealType } from "@/types";

/** Something the assistant proposes to log. Nothing is saved until the user confirms. */
export type LogProposal =
  | { kind: "drink"; typeId: string; amountMl: number }
  | {
      kind: "food";
      name: string;
      meal: MealType;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };

type RemoteLog = Record<string, unknown>;

const MEALS: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

/** Turns the server's log items into proposals, dropping anything malformed. */
export function toProposals(items: RemoteLog[] | undefined): LogProposal[] {
  const out: LogProposal[] = [];
  for (const it of items ?? []) {
    if (
      it.kind === "drink" &&
      typeof it.type === "string" &&
      Number(it.amountMl) > 0
    ) {
      out.push({
        kind: "drink",
        typeId: it.type,
        amountMl: Math.round(Number(it.amountMl)),
      });
    } else if (it.kind === "food" && typeof it.name === "string") {
      out.push({
        kind: "food",
        name: it.name,
        meal: MEALS.includes(it.meal as MealType)
          ? (it.meal as MealType)
          : "snack",
        calories: Number(it.calories) || 0,
        protein: Number(it.protein) || 0,
        carbs: Number(it.carbs) || 0,
        fat: Number(it.fat) || 0,
      });
    }
  }
  return out;
}

/** One-line description for the confirmation card. */
export function describeProposal(p: LogProposal): string {
  if (p.kind === "drink")
    return `${p.amountMl} ml ${getDrinkType(p.typeId)?.name ?? p.typeId}`;
  return `${p.name} · ~${Math.round(p.calories)} kcal`;
}

/** Secondary line (macros) for food items. */
export function describeDetail(p: LogProposal): string | null {
  if (p.kind === "drink") return null;
  return `P ${Math.round(p.protein)}g · C ${Math.round(p.carbs)}g · F ${Math.round(p.fat)}g`;
}

/** Saves the confirmed proposals into today's log, using the same stores as the manual screens. */
export function applyProposals(proposals: LogProposal[]) {
  const daily = useDailyLog.getState();
  for (const p of proposals) {
    if (p.kind === "drink") {
      daily.addDrink(p.typeId, p.amountMl);
      continue;
    }
    // The assistant only estimates, so each entry becomes one of "your foods" (reused if the same name repeats).
    const mine = useMyFood.getState();
    const same = mine.foods.find(
      (f) =>
        f.name.toLowerCase() === p.name.toLowerCase() &&
        Math.round(f.calories) === Math.round(p.calories) &&
        f.serving === "as logged",
    );
    const foodId =
      same?.id ??
      mine.addFood({
        name: p.name,
        serving: "as logged",
        calories: p.calories,
        protein: p.protein,
        carbs: p.carbs,
        fat: p.fat,
      });
    daily.addFoodToMeal(p.meal, foodId, 1);
  }
}
