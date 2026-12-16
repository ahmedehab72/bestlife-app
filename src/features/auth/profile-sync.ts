import { supabase } from "@/lib/supabase";
import { usePrefs } from "@/store/prefs";
import { useSettings } from "@/store/settings";
import { useTraining } from "@/store/training";
import type { Goals, User } from "@/types";

type ProfileRow = {
  id: string;
  email: string | null;
  name: string | null;
  sex: User["sex"] | null;
  age: number | null;
  weight_kg: number | null;
  height_cm: number | null;
  target_weight_kg: number | null;
  activity: User["activity"] | null;
  goal: User["goal"] | null;
  goal_focus: User["goalFocus"] | null;
  level: User["level"] | null;
  interests: string[] | null;
  wake_time: string;
  sleep_time: string;
  onboarding_done: boolean;
  banned: boolean;
  avatar_path?: string | null;
};

type GoalsRow = {
  water_ml: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  steps: number;
  workout_minutes: number;
};

export type RemoteProfile = { user: User | null; onboardingDone: boolean; banned: boolean; name: string; email: string; avatarPath?: string | null };

/** Loads the profile (and builds a `User` once onboarding was completed). Throws on network errors. */
export async function fetchProfile(userId: string, fallbackEmail: string): Promise<RemoteProfile> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle<ProfileRow>();
  if (error) throw error;
  if (!data) return { user: null, onboardingDone: false, banned: false, name: "", email: fallbackEmail };

  const email = data.email ?? fallbackEmail;
  const name = data.name ?? "";
  const complete = data.onboarding_done && data.sex && data.age && data.weight_kg && data.height_cm && data.activity && data.goal && data.level;
  if (!complete) return { user: null, onboardingDone: false, banned: data.banned, name, email, avatarPath: data.avatar_path };

  const user: User = {
    name,
    email,
    sex: data.sex!,
    age: Number(data.age),
    weightKg: Number(data.weight_kg),
    heightCm: Number(data.height_cm),
    goal: data.goal!,
    goalFocus: data.goal_focus ?? "healthy",
    interests: data.interests ?? [],
    targetWeightKg: Number(data.target_weight_kg ?? data.weight_kg),
    notifications: true,
    activity: data.activity!,
    level: data.level!,
    wakeTime: data.wake_time,
    sleepTime: data.sleep_time,
  };
  return { user, onboardingDone: true, banned: data.banned, name, email, avatarPath: data.avatar_path };
}

export async function fetchGoals(userId: string): Promise<Goals | null> {
  const { data, error } = await supabase.from("goals").select("*").eq("user_id", userId).maybeSingle<GoalsRow>();
  if (error) throw error;
  if (!data) return null;
  return {
    waterMl: data.water_ml,
    calories: data.calories,
    macros: { protein: data.protein, carbs: data.carbs, fat: data.fat },
    steps: data.steps,
    workoutMinutes: data.workout_minutes,
  };
}

export async function pushProfile(userId: string, user: User, onboardingDone: boolean) {
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    email: user.email,
    name: user.name,
    sex: user.sex,
    age: user.age,
    weight_kg: user.weightKg,
    height_cm: user.heightCm,
    target_weight_kg: user.targetWeightKg,
    activity: user.activity,
    goal: user.goal,
    goal_focus: user.goalFocus,
    level: user.level,
    interests: user.interests,
    wake_time: user.wakeTime,
    sleep_time: user.sleepTime,
    onboarding_done: onboardingDone,
  });
  if (error) throw error;
}

export async function pushGoals(userId: string, g: Goals) {
  const { error } = await supabase.from("goals").upsert({
    user_id: userId,
    water_ml: g.waterMl,
    calories: g.calories,
    protein: g.macros.protein,
    carbs: g.macros.carbs,
    fat: g.macros.fat,
    steps: g.steps,
    workout_minutes: g.workoutMinutes,
  });
  if (error) throw error;
}

/** Units, reminders, cups and favorites live in one `user_settings` row. */
export async function pushSettings(userId: string) {
  const st = useSettings.getState();
  const pr = usePrefs.getState();
  const { error } = await supabase.from("user_settings").upsert({
    user_id: userId,
    weight_unit: st.weightUnit,
    volume_unit: st.volumeUnit,
    reminders: st.reminders,
    favorites: { cups: pr.cups, foods: pr.favoriteFoods, exercises: pr.favoriteExercises, remindersOn: true },
  });
  if (error) throw error;
}

/**
 * Loads the settings. Returns true when the account was last saved before reminders were on by default:
 * the caller then turns them on once (`remindersOn` is stored with the next save, so later choices are kept).
 */
export async function pullSettings(userId: string): Promise<boolean> {
  const { data, error } = await supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!data) return true;
  useSettings.setState({
    weightUnit: data.weight_unit,
    volumeUnit: data.volume_unit,
    ...(Array.isArray(data.reminders) && data.reminders.length ? { reminders: data.reminders } : {}),
  });
  const f = (data.favorites ?? {}) as { cups?: unknown; foods?: string[]; exercises?: string[]; remindersOn?: boolean };
  usePrefs.setState({
    ...(Array.isArray(f.cups) && f.cups.length ? { cups: f.cups as never } : {}),
    favoriteFoods: f.foods ?? [],
    favoriteExercises: f.exercises ?? [],
  });
  return !f.remindersOn;
}

/** Turns on every reminder: the general ones, the planner's and the gym plan's. */
export function enableAllReminders() {
  const on = <T extends { reminder: boolean }>(x: T): T => (x.reminder ? x : { ...x, reminder: true });
  useSettings.setState((s) => ({ reminders: s.reminders.map((r) => ({ ...r, enabled: true })) }));
  usePrefs.setState((s) => ({ calendar: s.calendar.map(on), schedule: s.schedule.map(on) }));
  const { plan } = useTraining.getState();
  if (plan && !plan.reminder) useTraining.setState({ plan: on(plan), planDirty: true });
}

export async function touchLastSeen(userId: string) {
  await supabase.from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("id", userId);
}
