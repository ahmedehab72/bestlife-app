import { supabase } from "@/lib/supabase";
import { useCatalog } from "@/store/catalog";
import type { Exercise } from "@/types";

type Row = {
  id: string; name: string; category: Exercise["category"]; muscle: Exercise["muscle"] | null; level: Exercise["level"];
  duration_min: number; kcal: number; description: string; image: string | null;
};

/** Replaces the local exercise list with the one managed in the admin dashboard (keeps the old list if offline/empty). */
export async function syncCatalog() {
  const { data, error } = await supabase
    .from("exercises")
    .select("id, name, category, muscle, level, duration_min, kcal, description, image")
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
    })),
  );
}
