import { emptyDay } from "@/data/history";
import { toDateKey } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import { useDailyLog } from "@/store/daily-log";
import { usePrefs, type ScheduledWorkout } from "@/store/prefs";
import { useSession } from "@/store/session";
import type { DailyLog, Drink, Meal, WorkoutLog } from "@/types";

import { syncState } from "./sync-state";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Only rows created by the real app have UUID ids; demo/mock rows are never uploaded. */
const syncable = (id: string) => UUID_RE.test(id);

type Op = { table: string; kind: "upsert"; row: Record<string, unknown>; key: string } | { table: string; kind: "delete"; match: Record<string, unknown>; key: string };

const queue = new Map<string, Op>();
let timer: ReturnType<typeof setTimeout> | undefined;
let retry: ReturnType<typeof setTimeout> | undefined;

const userId = () => {
  const s = useSession.getState();
  return s.isSignedIn && s.onboardingDone ? s.userId : null;
};

function enqueue(op: Op) {
  queue.set(op.key, op);
  clearTimeout(timer);
  timer = setTimeout(() => void flush(), 800);
}

async function flush() {
  const uid = userId();
  if (!uid || queue.size === 0) return;
  const ops = [...queue.values()];
  let failed = false;

  const upserts = new Map<string, Record<string, unknown>[]>();
  for (const op of ops) if (op.kind === "upsert") upserts.set(op.table, [...(upserts.get(op.table) ?? []), op.row]);

  for (const [table, rows] of upserts) {
    const conflict = table === "weight_log" ? "user_id,date" : "id";
    const { error } = await supabase.from(table).upsert(rows, { onConflict: conflict });
    if (error) failed = true;
    else rows.length && ops.filter((o) => o.table === table && o.kind === "upsert").forEach((o) => queue.delete(o.key));
  }
  for (const op of ops) {
    if (op.kind !== "delete") continue;
    let q = supabase.from(op.table).delete();
    for (const [k, v] of Object.entries(op.match)) q = q.eq(k, v as string);
    const { error } = await q;
    if (error) failed = true;
    else queue.delete(op.key);
  }

  if (failed) {
    clearTimeout(retry);
    retry = setTimeout(() => void flush(), 20000); // offline? try again later
  }
}

/* ── row mappers ───────────────────────── */

const drinkRow = (uid: string, d: Drink) => ({ id: d.id, user_id: uid, type_id: d.typeId, amount_ml: d.amountMl, at: d.at });
const mealRow = (uid: string, m: Meal) => ({
  id: m.id, user_id: uid, type: m.type, items: m.items, calories: m.calories,
  protein: m.macros.protein, carbs: m.macros.carbs, fat: m.macros.fat, at: m.at,
});
const workoutRow = (uid: string, w: WorkoutLog) => ({
  id: w.id, user_id: uid, exercise_id: w.exerciseId, duration_min: w.durationMin, kcal: w.kcal, at: w.at,
});
const scheduleRow = (uid: string, s: ScheduledWorkout) => ({
  id: s.id, user_id: uid, exercise_id: s.exerciseId, date: s.date, time: s.time, reminder: s.reminder,
});

/* ── diffing ───────────────────────────── */

type Item = { id: string };
function diffById<T extends Item>(prev: T[], next: T[], onUpsert: (x: T) => void, onDelete: (id: string) => void) {
  const before = new Map(prev.map((x) => [x.id, x]));
  const after = new Set(next.map((x) => x.id));
  for (const x of next) {
    if (!syncable(x.id)) continue;
    const old = before.get(x.id);
    if (!old || JSON.stringify(old) !== JSON.stringify(x)) onUpsert(x);
  }
  for (const x of prev) if (syncable(x.id) && !after.has(x.id)) onDelete(x.id);
}

function onLogsChanged(prev: Record<string, DailyLog>, next: Record<string, DailyLog>) {
  const uid = userId();
  if (!uid || syncState.applyingRemote || prev === next) return;
  const dates = new Set([...Object.keys(prev), ...Object.keys(next)]);
  for (const date of dates) {
    const a = prev[date];
    const b = next[date];
    if (a === b) continue;
    const up = (table: string, row: Record<string, unknown>) => enqueue({ table, kind: "upsert", row, key: `${table}:${row.id}` });
    const del = (table: string) => (id: string) => enqueue({ table, kind: "delete", match: { id }, key: `${table}:${id}` });
    diffById(a?.drinks ?? [], b?.drinks ?? [], (x) => up("drink_logs", drinkRow(uid, x)), del("drink_logs"));
    diffById(a?.meals ?? [], b?.meals ?? [], (x) => up("meal_logs", mealRow(uid, x)), del("meal_logs"));
    diffById(a?.workouts ?? [], b?.workouts ?? [], (x) => up("workout_logs", workoutRow(uid, x)), del("workout_logs"));
  }
}

/** Starts uploading new/edited/removed logs, schedule and weight entries as they happen. */
export function startLogUploadSync() {
  useDailyLog.subscribe((s, p) => onLogsChanged(p.logs, s.logs));

  usePrefs.subscribe((s, p) => {
    const uid = userId();
    if (!uid || syncState.applyingRemote) return;
    diffById(p.schedule, s.schedule, (x) => enqueue({ table: "scheduled_workouts", kind: "upsert", row: scheduleRow(uid, x), key: `sch:${x.id}` }), (id) =>
      enqueue({ table: "scheduled_workouts", kind: "delete", match: { id }, key: `sch:${id}` }),
    );
    if (s.weightLog !== p.weightLog) {
      const before = new Map(p.weightLog.map((w) => [w.date, w.kg]));
      for (const w of s.weightLog)
        if (before.get(w.date) !== w.kg) enqueue({ table: "weight_log", kind: "upsert", row: { user_id: uid, date: w.date, kg: w.kg }, key: `w:${w.date}` });
    }
  });
}

/* ── download + merge ──────────────────── */

const SINCE_DAYS = 120;

/** Pulls the account's logs from the server into the stores and uploads any local-only real logs. */
export async function pullAndMergeLogs(uid: string) {
  const since = new Date(Date.now() - SINCE_DAYS * 86400000).toISOString();
  const [drinks, meals, workouts, schedule, weights] = await Promise.all([
    supabase.from("drink_logs").select("*").eq("user_id", uid).gte("at", since).limit(5000),
    supabase.from("meal_logs").select("*").eq("user_id", uid).gte("at", since).limit(5000),
    supabase.from("workout_logs").select("*").eq("user_id", uid).gte("at", since).limit(5000),
    supabase.from("scheduled_workouts").select("*").eq("user_id", uid).limit(1000),
    supabase.from("weight_log").select("*").eq("user_id", uid).limit(1000),
  ]);
  for (const r of [drinks, meals, workouts, schedule, weights]) if (r.error) throw r.error;

  const logs: Record<string, DailyLog> = { ...useDailyLog.getState().logs };
  const day = (iso: string) => {
    const k = toDateKey(new Date(iso));
    logs[k] = { ...(logs[k] ?? emptyDay(k)) };
    return logs[k];
  };
  const have = new Set<string>();
  for (const d of Object.values(logs)) [...d.drinks, ...d.meals, ...d.workouts].forEach((x) => have.add(x.id));
  const serverIds = new Set<string>();

  for (const r of drinks.data ?? []) {
    serverIds.add(r.id);
    if (have.has(r.id)) continue;
    const d = day(r.at);
    d.drinks = [...d.drinks, { id: r.id, typeId: r.type_id, amountMl: r.amount_ml, at: r.at }];
  }
  for (const r of meals.data ?? []) {
    serverIds.add(r.id);
    if (have.has(r.id)) continue;
    const d = day(r.at);
    d.meals = [...d.meals, { id: r.id, type: r.type, items: r.items, calories: r.calories, macros: { protein: Number(r.protein), carbs: Number(r.carbs), fat: Number(r.fat) }, at: r.at }];
  }
  for (const r of workouts.data ?? []) {
    serverIds.add(r.id);
    if (have.has(r.id)) continue;
    const d = day(r.at);
    d.workouts = [...d.workouts, { id: r.id, exerciseId: r.exercise_id, durationMin: r.duration_min, kcal: r.kcal, at: r.at }];
  }

  const prefs = usePrefs.getState();
  const localSchedule = new Set(prefs.schedule.map((s) => s.id));
  const mergedSchedule = [
    ...prefs.schedule,
    ...(schedule.data ?? [])
      .filter((r) => !localSchedule.has(r.id))
      .map((r) => ({ id: r.id, exerciseId: r.exercise_id, date: r.date, time: r.time, reminder: r.reminder })),
  ];
  const w = new Map(prefs.weightLog.map((x) => [x.date, x.kg]));
  for (const r of weights.data ?? []) if (!w.has(r.date)) w.set(r.date, Number(r.kg));
  const mergedWeights = [...w].map(([date, kg]) => ({ date, kg })).sort((a, b) => a.date.localeCompare(b.date));

  syncState.applyingRemote = true;
  try {
    useDailyLog.setState({ logs });
    usePrefs.setState({ schedule: mergedSchedule, weightLog: mergedWeights });
  } finally {
    syncState.applyingRemote = false;
  }

  // Local real logs the server doesn't have yet (e.g. added offline) → upload.
  for (const d of Object.values(logs)) {
    for (const x of d.drinks) if (syncable(x.id) && !serverIds.has(x.id)) enqueue({ table: "drink_logs", kind: "upsert", row: drinkRow(uid, x), key: `drink_logs:${x.id}` });
    for (const x of d.meals) if (syncable(x.id) && !serverIds.has(x.id)) enqueue({ table: "meal_logs", kind: "upsert", row: mealRow(uid, x), key: `meal_logs:${x.id}` });
    for (const x of d.workouts) if (syncable(x.id) && !serverIds.has(x.id)) enqueue({ table: "workout_logs", kind: "upsert", row: workoutRow(uid, x), key: `workout_logs:${x.id}` });
  }
  const serverSchedule = new Set((schedule.data ?? []).map((r) => r.id));
  for (const s of mergedSchedule) if (syncable(s.id) && !serverSchedule.has(s.id)) enqueue({ table: "scheduled_workouts", kind: "upsert", row: scheduleRow(uid, s), key: `sch:${s.id}` });
}
