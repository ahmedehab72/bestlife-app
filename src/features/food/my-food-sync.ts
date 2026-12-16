import { supabase } from "@/lib/supabase";
import { useMyFood } from "@/store/my-food";
import { useSession } from "@/store/session";

const userId = () => {
  const s = useSession.getState();
  return s.isSignedIn && s.onboardingDone ? s.userId : null;
};

let running = false;
let again = false;

/** Uploads the user's foods and meals the server doesn't have yet. Safe to call often. */
export async function pushMyFood() {
  const uid = userId();
  if (!uid) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    const { foods, meals } = useMyFood.getState();
    const pendingFoods = foods.filter((f) => !f.synced);
    if (pendingFoods.length) {
      const { error } = await supabase.from("user_foods").upsert(
        pendingFoods.map((f) => ({ id: f.id, user_id: uid, name: f.name, serving: f.serving, meals: f.meals?.length ? f.meals : null, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat })),
      );
      if (!error) useMyFood.setState((s) => ({ foods: s.foods.map((f) => (pendingFoods.some((p) => p.id === f.id && JSON.stringify(p) === JSON.stringify(f)) ? { ...f, synced: true } : f)) }));
    }
    // Foods first: a meal row may reference them.
    const pendingMeals = meals.filter((m) => !m.synced);
    if (pendingMeals.length) {
      const { error } = await supabase.from("user_meals").upsert(pendingMeals.map((m) => ({ id: m.id, user_id: uid, name: m.name, type: m.type, items: m.items })));
      if (!error) useMyFood.setState((s) => ({ meals: s.meals.map((m) => (pendingMeals.some((p) => p.id === m.id && JSON.stringify(p) === JSON.stringify(m)) ? { ...m, synced: true } : m)) }));
    }
  } catch {
    // offline: retried on the next change / app start
  } finally {
    running = false;
    if (again) {
      again = false;
      void pushMyFood();
    }
  }
}

export async function deleteRemoteFood(id: string) {
  if (userId()) await supabase.from("user_foods").delete().eq("id", id);
}
export async function deleteRemoteMeal(id: string) {
  if (userId()) await supabase.from("user_meals").delete().eq("id", id);
}

/** Pulls the account's own foods and meals (e.g. after reinstalling) and merges them with the local ones. */
export async function pullMyFood() {
  const uid = userId();
  if (!uid) return;
  const [foods, meals] = await Promise.all([
    supabase.from("user_foods").select("*").eq("user_id", uid).order("created_at", { ascending: false }).limit(1000),
    supabase.from("user_meals").select("*").eq("user_id", uid).order("created_at", { ascending: false }).limit(500),
  ]);
  if (foods.error || meals.error) return;
  const s = useMyFood.getState();
  const haveF = new Set(s.foods.map((f) => f.id));
  const haveM = new Set(s.meals.map((m) => m.id));
  useMyFood.setState({
    foods: [
      ...s.foods,
      ...(foods.data ?? []).filter((r) => !haveF.has(r.id)).map((r) => ({
        id: r.id, name: r.name, serving: r.serving, ...(r.meals?.length ? { meals: r.meals } : {}), calories: Number(r.calories), protein: Number(r.protein), carbs: Number(r.carbs), fat: Number(r.fat), synced: true,
      })),
    ],
    meals: [
      ...s.meals,
      ...(meals.data ?? []).filter((r) => !haveM.has(r.id)).map((r) => ({ id: r.id, name: r.name, type: r.type, items: r.items, synced: true })),
    ],
  });
  await pushMyFood();
}

/** Starts uploading whenever the user's foods or meals change. */
export function startMyFoodSync() {
  useMyFood.subscribe((s, p) => {
    if ((s.foods !== p.foods || s.meals !== p.meals) && (s.foods.some((f) => !f.synced) || s.meals.some((m) => !m.synced))) void pushMyFood();
  });
}
