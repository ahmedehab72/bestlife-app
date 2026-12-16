import { supabase } from "@/lib/supabase";
import { useCatalog } from "@/store/catalog";
import type { MealPlan } from "@/data/meal-plans";
import type { DrinkType, Exercise, FoodItem, Move, PlanMove } from "@/types";

type Row = {
  id: string; name: string; category: Exercise["category"]; muscle: Exercise["muscle"] | null; level: Exercise["level"];
  duration_min: number; kcal: number; description: string; image: string | null;
  moves: { move_id: string; seconds: number; rest: number; sets?: number; reps_min?: number; reps_max?: number; unit?: "reps" | "sec"; focus?: string }[] | null;
};

type MoveRow = {
  id: string; name: string; category: Move["category"]; muscle: Move["muscle"] | null; level: Move["level"]; equipment: string;
  primary_muscles: string[]; secondary_muscles: string[]; instructions: string[]; tips: string; gif_url: string | null; frames: string[];
};

/** Replaces the local exercise and meal-plan lists with the one managed in the admin dashboard (keeps the old list if offline/empty). */
export async function syncCatalog() {
  await Promise.all([syncExercises(), syncMoves(), syncDrinkTypes(), syncMealPlans(), syncFoods()]);
}

async function syncFoods() {
  const { data, error } = await supabase
    .from("foods")
    .select("id, name, serving, calories, protein, carbs, fat")
    .eq("active", true)
    .order("sort", { ascending: true })
    .order("name", { ascending: true });
  // An empty list is a real answer here (users add their own foods), so it replaces what the device had.
  if (error || !data) return;
  useCatalog.getState().setFoods(
    (data as FoodItem[]).map((r) => ({
      id: r.id, name: r.name, serving: r.serving, calories: Number(r.calories),
      protein: Number(r.protein), carbs: Number(r.carbs), fat: Number(r.fat),
    })),
  );
}

async function syncMealPlans() {
  const { data, error } = await supabase
    .from("meal_plans")
    .select("id, name, type, goals, items, image")
    .eq("active", true)
    .order("sort", { ascending: true })
    .order("name", { ascending: true });
  if (error || !data || data.length === 0) return;
  useCatalog.getState().setMealPlans(
    (data as { id: string; name: string; type: MealPlan["type"]; goals: MealPlan["goals"]; items: MealPlan["items"]; image: string | null }[]).map((r) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      goals: r.goals,
      items: r.items,
      ...(r.image ? { image: r.image } : {}),
    })),
  );
}

async function syncExercises() {
  const { data, error } = await supabase
    .from("exercises")
    .select("id, name, category, muscle, level, duration_min, kcal, description, image, moves")
    .eq("active", true)
    .order("sort", { ascending: true })
    .order("name", { ascending: true });
  if (error || !data || data.length === 0) return;
  useCatalog.getState().setExercises(
    (data as Row[]).map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      ...(r.muscle ? { muscle: r.muscle } : {}),
      level: r.level,
      durationMin: r.duration_min,
      kcal: r.kcal,
      description: r.description,
      ...(r.image ? { image: r.image } : {}),
      ...(r.moves?.length ? { moves: r.moves.map((m): PlanMove => ({
        moveId: m.move_id, seconds: m.seconds, rest: m.rest,
        ...(m.sets ? { sets: m.sets, repsMin: m.reps_min ?? 8, repsMax: m.reps_max ?? 12, unit: m.unit ?? "reps", focus: m.focus ?? "" } : {}),
      })) } : {}),
    })),
  );
}

async function syncMoves() {
  const { data, error } = await supabase
    .from("moves")
    .select("id, name, category, muscle, level, equipment, primary_muscles, secondary_muscles, instructions, tips, gif_url, frames")
    .eq("active", true)
    .order("sort", { ascending: true })
    .order("name", { ascending: true })
    .limit(2000);
  if (error || !data || data.length === 0) return;
  useCatalog.getState().setMoves(
    (data as MoveRow[]).map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      ...(r.muscle ? { muscle: r.muscle } : {}),
      level: r.level,
      equipment: r.equipment,
      primaryMuscles: r.primary_muscles ?? [],
      secondaryMuscles: r.secondary_muscles ?? [],
      instructions: r.instructions ?? [],
      tips: r.tips ?? "",
      ...(r.gif_url ? { gifUrl: r.gif_url } : {}),
      frames: r.frames ?? [],
    })),
  );
}

type DrinkRow = {
  id: string; name: string; category: DrinkType["category"]; hydration: number; caffeine_per_100ml: number; kcal_per_100ml: number;
  sugar_g_per_100ml: number; icon: string; image: string | null; description: string; benefits: string[]; tip: string;
};

async function syncDrinkTypes() {
  const { data, error } = await supabase
    .from("drink_types")
    .select("id, name, category, hydration, caffeine_per_100ml, kcal_per_100ml, sugar_g_per_100ml, icon, image, description, benefits, tip")
    .eq("active", true)
    .order("sort", { ascending: true })
    .order("name", { ascending: true });
  if (error || !data || data.length === 0) return;
  useCatalog.getState().setDrinkTypes(
    (data as DrinkRow[]).map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      hydration: Number(r.hydration),
      caffeinePer100ml: Number(r.caffeine_per_100ml),
      kcalPer100ml: Number(r.kcal_per_100ml),
      sugarPer100ml: Number(r.sugar_g_per_100ml),
      icon: r.icon,
      ...(r.image ? { image: r.image } : {}),
      description: r.description ?? "",
      benefits: r.benefits ?? [],
      tip: r.tip ?? "",
    })),
  );
}
