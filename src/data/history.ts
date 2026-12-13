import { EXERCISES } from "@/data/exercises";
import { addDays, toDateKey } from "@/lib/date";
import { buildMeal } from "@/lib/nutrition";
import type { DailyLog, Drink, MealType, WorkoutLog } from "@/types";

/** Small deterministic PRNG so the mock history is identical on every launch. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MEAL_TEMPLATES: Record<MealType, string[][]> = {
  breakfast: [
    ["foul", "baladi-bread"],
    ["omelette", "toast", "tomato"],
    ["oats", "banana", "honey"],
    ["yogurt", "dates"],
  ],
  lunch: [
    ["chicken-grilled", "rice", "salad"],
    ["koshari"],
    ["fish-grilled", "brown-rice", "broccoli"],
    ["beef-kofta", "rice", "salad"],
    ["molokhia", "rice", "chicken-grilled"],
  ],
  dinner: [
    ["tuna", "salad", "toast"],
    ["lentil-soup", "baladi-bread"],
    ["shawarma"],
    ["pasta", "chicken-grilled"],
  ],
  snack: [["apple"], ["almonds"], ["protein-bar"], ["banana", "peanut-butter"], ["chocolate"]],
};

const pick = <T,>(rand: () => number, list: T[]): T => list[Math.floor(rand() * list.length)];

function atTime(day: Date, hour: number, minute = 0): Date {
  const d = new Date(day);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function makeDay(day: Date, seed: number): DailyLog {
  const rand = mulberry32(seed);
  const date = toDateKey(day);

  // Drinks: 5–9 drinks, mostly water.
  const drinks: Drink[] = [];
  const drinkCount = 6 + Math.floor(rand() * 6);
  for (let i = 0; i < drinkCount; i++) {
    const isWater = rand() < 0.7;
    drinks.push({
      id: `h-${date}-d${i}`,
      typeId: isWater ? "water" : pick(rand, ["coffee", "tea", "juice", "milk"]),
      amountMl: pick(rand, [250, 330, 500]),
      at: atTime(day, Math.min(22, 7 + i * 1.5), Math.floor(rand() * 50)).toISOString(),
    });
  }

  // Workouts: roughly 4 days out of 7.
  const workouts: WorkoutLog[] = [];
  if (rand() < 0.57) {
    const ex = pick(rand, EXERCISES);
    workouts.push({
      id: `h-${date}-w`,
      exerciseId: ex.id,
      durationMin: ex.durationMin,
      kcal: ex.kcal,
      at: atTime(day, 17, 30).toISOString(),
    });
  }

  const meals = (["breakfast", "lunch", "dinner"] as const).map((type, i) =>
    buildMeal(
      type,
      pick(rand, MEAL_TEMPLATES[type]).map((foodId) => ({ foodId, servings: 1 })),
      atTime(day, [8, 14, 20][i]),
    ),
  );
  if (rand() < 0.7) {
    meals.push(
      buildMeal(
        "snack",
        pick(rand, MEAL_TEMPLATES.snack).map((foodId) => ({ foodId, servings: 1 })),
        atTime(day, 17),
      ),
    );
  }

  return {
    date,
    workouts,
    steps: Math.round(4500 + rand() * 7500),
    sleepHours: Math.round((5.5 + rand() * 3) * 10) / 10,
    heartRate: Math.round(62 + rand() * 14),
    drinks,
    meals,
  };
}

/** Fake logs for the 30 days before today, keyed by "YYYY-MM-DD". */
export function generateHistory(days = 30): Record<string, DailyLog> {
  const today = new Date();
  const out: Record<string, DailyLog> = {};
  for (let i = days; i >= 1; i--) {
    const day = addDays(today, -i);
    out[toDateKey(day)] = makeDay(day, 1000 + i);
  }
  return out;
}

export function emptyDay(date: string): DailyLog {
  return { date, workouts: [], steps: 0, sleepHours: 0, heartRate: 0, drinks: [], meals: [] };
}
