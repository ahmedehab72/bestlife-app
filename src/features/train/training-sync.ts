import { supabase } from "@/lib/supabase";
import { useSession } from "@/store/session";
import { useTraining } from "@/store/training";
import type { TrainingLog, TrainingPlan } from "@/types";

import { syncState } from "../sync/sync-state";

const userId = () => {
  const s = useSession.getState();
  return s.isSignedIn && s.onboardingDone ? s.userId : null;
};

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;

const later = (ms: number) => {
  clearTimeout(timer);
  timer = setTimeout(() => void push(), ms);
};

/** Uploads the plan and any workout the server doesn't have. Everything stays on the device until it succeeds. */
async function push() {
  const uid = userId();
  if (!uid) return;
  if (running) return later(1500);
  running = true;
  let failed = false;
  try {
    const { plan, planDirty, logs } = useTraining.getState();
    if (planDirty) {
      const { error } = plan
        ? await supabase.from("training_plans").upsert({ user_id: uid, plan })
        : await supabase.from("training_plans").delete().eq("user_id", uid);
      if (error) failed = true;
      else if (useTraining.getState().plan === plan) useTraining.setState({ planDirty: false });
    }
    const pending = logs.filter((l) => !l.synced);
    if (pending.length) {
      const { error } = await supabase.from("training_logs").upsert(
        pending.map((l) => ({
          id: l.id, user_id: uid, plan_session_id: l.planSessionId ?? null, title: l.title, date: l.date, at: l.at,
          duration_sec: l.durationSec, kcal: l.kcal, feel: l.feel ?? null, light: l.light, moves: l.moves,
        })),
      );
      if (error) failed = true;
      else {
        // Only the versions just sent: one edited meanwhile is uploaded again.
        const now = new Set(useTraining.getState().logs);
        useTraining.getState().markSynced(pending.filter((l) => now.has(l)).map((l) => l.id));
      }
    }
  } catch {
    failed = true;
  } finally {
    running = false;
  }
  if (failed) later(60_000);
}

export function startTrainingSync() {
  useTraining.subscribe((s, p) => {
    if (syncState.applyingRemote || !userId()) return;
    if ((s.plan !== p.plan && s.planDirty) || (s.logs !== p.logs && s.logs.some((l) => !l.synced))) later(1200);
  });
}

type LogRow = {
  id: string; plan_session_id: string | null; title: string; date: string; at: string; duration_sec: number; kcal: number;
  feel: TrainingLog["feel"] | null; light: boolean; moves: TrainingLog["moves"];
};

/** Brings the plan and past workouts to this device; unsent local changes win. */
export async function pullTraining(uid: string) {
  try {
    const [plan, logs] = await Promise.all([
      supabase.from("training_plans").select("plan").eq("user_id", uid).maybeSingle(),
      supabase.from("training_logs").select("*").eq("user_id", uid).order("at", { ascending: false }).limit(300),
    ]);
    if (useSession.getState().userId !== uid) return;
    const state = useTraining.getState();
    if (!plan.error && !state.planDirty) useTraining.setState({ plan: (plan.data?.plan as TrainingPlan | undefined) ?? null });
    if (!logs.error) {
      const local = useTraining.getState().logs;
      const have = new Set(local.map((l) => l.id));
      const extra = ((logs.data ?? []) as LogRow[]).filter((r) => !have.has(r.id)).map((r): TrainingLog => ({
        id: r.id, title: r.title, date: r.date, at: r.at, durationSec: r.duration_sec, kcal: r.kcal, light: r.light, moves: r.moves, synced: true,
        ...(r.plan_session_id ? { planSessionId: r.plan_session_id } : {}),
        ...(r.feel ? { feel: r.feel } : {}),
      }));
      if (extra.length) useTraining.setState({ logs: [...local, ...extra].sort((a, b) => b.at.localeCompare(a.at)) });
    }
  } catch {
    // offline: the device copy is used
  }
  later(500);
}
