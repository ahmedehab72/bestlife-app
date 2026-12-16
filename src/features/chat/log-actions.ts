import { getDrinkType } from "@/lib/catalog";
import { addDays, formatShortDate, toDateKey } from "@/lib/date";
import { useDailyLog } from "@/store/daily-log";
import { useMyFood } from "@/store/my-food";
import { usePrefs } from "@/store/prefs";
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
      /** 0 = already eaten; 1-6 = the assistant is planning it that many days ahead. */
      daysAhead: number;
      /** "HH:mm" when the user named a time for a planned meal. */
      time?: string;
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
        daysAhead: Math.min(
          6,
          Math.max(0, Math.round(Number(it.daysAhead)) || 0),
        ),
        ...(typeof it.time === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(it.time)
          ? { time: it.time }
          : {}),
      });
    }
  }
  return out;
}

/** "Tomorrow" or a short date for a day offset. */
function dayLabel(daysAhead: number, now: Date = new Date()): string {
  if (daysAhead === 0) return "Today";
  if (daysAhead === 1) return "Tomorrow";
  return formatShortDate(toDateKey(addDays(now, daysAhead)));
}

/** True when the assistant is proposing future meals for the planner rather than something already eaten. */
export const isPlan = (proposals: LogProposal[]) =>
  proposals.some((p) => p.kind === "food" && p.daysAhead > 0);

/** One-line description for the confirmation card. */
export function describeProposal(p: LogProposal): string {
  if (p.kind === "drink")
    return `${p.amountMl} ml ${getDrinkType(p.typeId)?.name ?? p.typeId}`;
  return `${p.name} · ~${Math.round(p.calories)} kcal${p.daysAhead > 0 ? ` · ${dayLabel(p.daysAhead)}${p.time ? ` ${p.time}` : ""}` : ""}`;
}

/** Secondary line (macros) for food items. */
export function describeDetail(p: LogProposal): string | null {
  if (p.kind === "drink") return null;
  return `P ${Math.round(p.protein)}g · C ${Math.round(p.carbs)}g · F ${Math.round(p.fat)}g`;
}

type FoodProposal = Extract<LogProposal, { kind: "food" }>;

/** The assistant only estimates, so each entry becomes one of "your foods" (reused if the same name repeats). */
function ensureFood(p: FoodProposal): string {
  const mine = useMyFood.getState();
  const same = mine.foods.find(
    (f) =>
      f.name.toLowerCase() === p.name.toLowerCase() &&
      Math.round(f.calories) === Math.round(p.calories) &&
      f.serving === "as logged",
  );
  return (
    same?.id ??
    mine.addFood({
      name: p.name,
      serving: "as logged",
      meals: [p.meal],
      calories: p.calories,
      protein: p.protein,
      carbs: p.carbs,
      fat: p.fat,
    })
  );
}

/** Saves the confirmed proposals into today's log, using the same stores as the manual screens. */
export function applyProposals(proposals: LogProposal[]) {
  const daily = useDailyLog.getState();
  for (const p of proposals) {
    if (p.kind === "drink") daily.addDrink(p.typeId, p.amountMl);
    else daily.addFoodToMeal(p.meal, ensureFood(p), 1);
  }
}

/** Usual time of day for each meal, used when planning it. */
const MEAL_TIME = {
  breakfast: "08:00",
  lunch: "13:00",
  dinner: "20:00",
  snack: "17:00",
} as const;

/** True when at least one proposal can go on the weekly planner (drinks can't). */
export const canPlan = (proposals: LogProposal[]) =>
  proposals.some((p) => p.kind === "food");

/** The next 7 days as choices for the planner. */
export function plannerDays(
  now: Date = new Date(),
): { date: string; label: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(now, i);
    const date = toDateKey(d);
    const label =
      i === 0 ? "Today" : i === 1 ? "Tomorrow" : formatShortDate(date);
    return { date, label };
  });
}

/** Adds the food proposals to the weekly planner (not to the log): all on `date`, or each on the day the assistant named. Returns how many were planned. */
export function planProposals(
  proposals: LogProposal[],
  date?: string,
  /** Remind the user at the planned time (needs notification permission). */
  reminder = false,
): number {
  const prefs = usePrefs.getState();
  let planned = 0;
  for (const p of proposals) {
    if (p.kind !== "food") continue;
    prefs.saveCalendarEntry({
      kind: "meal",
      title: p.name,
      date: date ?? toDateKey(addDays(new Date(), Math.max(1, p.daysAhead))),
      time: p.time ?? MEAL_TIME[p.meal],
      reminder,
      completed: false,
      mealType: p.meal,
      foodId: ensureFood(p),
    });
    planned++;
  }
  return planned;
}
