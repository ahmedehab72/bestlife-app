import { supabase } from "@/lib/supabase";
import { uid as newId } from "@/lib/date";
import { PHOTO_BUCKET, PHOTO_EXT, readBytes } from "@/lib/user-photos";
import { useMyFood, type MyMeal } from "@/store/my-food";
import { useSession } from "@/store/session";

const userId = () => {
  const s = useSession.getState();
  return s.isSignedIn && s.onboardingDone ? s.userId : null;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Sends a meal's photo. Returns the fields to store, or null to try again later; a photo whose file is gone is dropped. */
async function uploadPhoto(uid: string, m: MyMeal): Promise<Pick<MyMeal, "imagePath" | "photoUri" | "photoMime"> | null> {
  const bytes = await readBytes(m.photoUri!).catch(() => null);
  if (!bytes) return { photoUri: undefined, photoMime: undefined };
  const mime = m.photoMime ?? "image/jpeg";
  const path = `${uid}/meals/${newId()}.${PHOTO_EXT[mime] ?? "jpg"}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, bytes, { contentType: mime }).catch(() => ({ error: true }));
  return error ? null : { imagePath: path };
}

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
        pendingFoods.map((f) => ({ id: f.id, user_id: uid, name: f.name, serving: f.serving, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat })),
      );
      if (!error) useMyFood.setState((s) => ({ foods: s.foods.map((f) => (pendingFoods.some((p) => p.id === f.id && JSON.stringify(p) === JSON.stringify(f)) ? { ...f, synced: true } : f)) }));
    }
    // Foods first: a meal row may reference them.
    const pendingMeals = meals.filter((m) => !m.synced);
    if (pendingMeals.length) {
      const ready: MyMeal[] = [];
      for (const meal of pendingMeals) {
        let m = meal;
        if (m.photoUri && !m.imagePath) {
          const done = await uploadPhoto(uid, m);
          if (!done) continue; // offline: this meal is retried on the next change / app start
          m = { ...m, ...done };
          // Keep the new path on the device right away, so a failed row upload doesn't send the file again.
          useMyFood.setState((s) => ({ meals: s.meals.map((x) => (x.id === m.id && same(x, meal) ? { ...m } : x)) }));
        }
        ready.push(m);
      }
      if (ready.length) {
        const { error } = await supabase
          .from("user_meals")
          .upsert(ready.map((m) => ({ id: m.id, user_id: uid, name: m.name, type: m.type, items: m.items, image_path: m.imagePath ?? null })));
        if (!error) useMyFood.setState((s) => ({ meals: s.meals.map((f) => (ready.some((p) => p.id === f.id && same(p, f)) ? { ...f, synced: true } : f)) }));
      }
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
/** Removes a meal's photo file from the account (best effort). */
export async function removeMealPhoto(path: string) {
  if (userId()) await supabase.storage.from(PHOTO_BUCKET).remove([path]).catch(() => {});
}
export async function deleteRemoteMeal(id: string, imagePath?: string) {
  if (!userId()) return;
  await supabase.from("user_meals").delete().eq("id", id);
  if (imagePath) await removeMealPhoto(imagePath);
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
        id: r.id, name: r.name, serving: r.serving, calories: Number(r.calories), protein: Number(r.protein), carbs: Number(r.carbs), fat: Number(r.fat), synced: true,
      })),
    ],
    meals: [
      ...s.meals,
      ...(meals.data ?? []).filter((r) => !haveM.has(r.id)).map((r) => ({ id: r.id, name: r.name, type: r.type, items: r.items, ...(r.image_path ? { imagePath: r.image_path } : {}), synced: true })),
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
