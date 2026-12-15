import { create } from "zustand";
import { persist } from "zustand/middleware";

import { toDateKey, uid } from "@/lib/date";
import { addDaysKey, slideSessions, setsDone, strengthKcal } from "@/lib/training";
import type { Feel, MoveLog, PlannedMove, SetLog, TrainingLog, TrainingPlan } from "@/types";

import { useDailyLog } from "./daily-log";
import { persistOptions } from "./storage";
import { useUser } from "./user";

/** The workout being done right now. Saved on every tap, so closing the app loses nothing. */
export type ActiveWorkout = {
  planSessionId?: string;
  /** Catalogue id used in the daily log, e.g. "gym-day-legs". */
  exerciseId: string;
  title: string;
  startedAt: number;
  light: boolean;
  index: number;
  moves: MoveLog[];
  /** When the current rest ends (ms), if resting. */
  restUntil: number | null;
};

type TrainingState = {
  plan: TrainingPlan | null;
  /** True while the plan has changes the server hasn't seen. */
  planDirty: boolean;
  logs: TrainingLog[];
  active: ActiveWorkout | null;

  setPlan: (plan: TrainingPlan) => void;
  endPlan: () => void;
  /** Moves missed sessions forward. Pass `postpone` to also push today's to the next training day. */
  catchUp: (postpone?: boolean) => void;
  swapMove: (sessionId: string, moveId: string, next: PlannedMove, everyWeek: boolean) => void;

  start: (workout: Omit<ActiveWorkout, "startedAt" | "index" | "restUntil">) => void;
  setActive: (patch: Partial<Pick<ActiveWorkout, "index" | "restUntil">>) => void;
  updateSet: (move: number, set: number, patch: Partial<SetLog>) => void;
  addSet: (move: number) => void;
  discard: () => void;
  /** Saves the active workout and returns its log id (null if no set was done). */
  finish: () => string | null;

  setFeel: (logId: string, feel: Feel) => void;
  markSynced: (ids: string[]) => void;
};

export const useTraining = create<TrainingState>()(
  persist(
    (set, get) => ({
      plan: null,
      planDirty: false,
      logs: [],
      active: null,

      setPlan: (plan) => set({ plan, planDirty: true }),
      endPlan: () => set({ plan: null, planDirty: true }),

      catchUp: (postpone = false) => {
        const { plan } = get();
        if (!plan) return;
        const today = toDateKey();
        const sessions = slideSessions(plan.sessions, plan.weekdays, postpone ? addDaysKey(today, 1) : today);
        if (sessions !== plan.sessions) set({ plan: { ...plan, sessions }, planDirty: true });
      },

      swapMove: (sessionId, moveId, next, everyWeek) =>
        set((s) => {
          if (!s.plan) return s;
          const source = s.plan.sessions.find((x) => x.id === sessionId);
          if (!source) return s;
          const sessions = s.plan.sessions.map((x) => {
            const applies = x.id === sessionId || (everyWeek && !x.done && x.title === source.title);
            if (!applies || x.moves.some((m) => m.moveId === next.moveId)) return x;
            return { ...x, moves: x.moves.map((m) => (m.moveId === moveId ? next : m)) };
          });
          return { plan: { ...s.plan, sessions }, planDirty: true };
        }),

      start: (workout) => set({ active: { ...workout, startedAt: Date.now(), index: 0, restUntil: null } }),
      setActive: (patch) => set((s) => (s.active ? { active: { ...s.active, ...patch } } : s)),
      updateSet: (move, index, patch) =>
        set((s) => {
          if (!s.active) return s;
          const moves = s.active.moves.map((m, i) => {
            if (i !== move) return m;
            return {
              ...m,
              log: m.log.map((x, n) => {
                if (n === index) return { ...x, ...patch };
                // Sets that are still to come follow the weight just chosen.
                return n > index && !x.done && patch.kg !== undefined ? { ...x, kg: patch.kg } : x;
              }),
            };
          });
          return { active: { ...s.active, moves } };
        }),
      addSet: (move) =>
        set((s) => {
          if (!s.active) return s;
          const moves = s.active.moves.map((m, i) => (i === move ? { ...m, log: [...m.log, { ...m.log[m.log.length - 1], done: false }] } : m));
          return { active: { ...s.active, moves } };
        }),
      discard: () => set({ active: null }),

      finish: () => {
        const { active, plan, logs } = get();
        if (!active) return null;
        const moves = active.moves.map((m) => ({ ...m, log: m.log.filter((x) => x.done) })).filter((m) => m.log.length);
        if (!setsDone(moves)) {
          set({ active: null });
          return null;
        }
        // A workout left open overnight shouldn't count as ten hours.
        const durationSec = Math.min(4 * 3600, Math.max(60, Math.round((Date.now() - active.startedAt) / 1000)));
        const kcal = strengthKcal(useUser.getState().user?.weightKg ?? 70, durationSec);
        const date = toDateKey();
        const log: TrainingLog = {
          id: uid(), title: active.title, date, at: new Date().toISOString(), durationSec, kcal, light: active.light, moves,
          ...(active.planSessionId ? { planSessionId: active.planSessionId } : {}),
        };
        set({
          active: null,
          logs: [log, ...logs],
          ...(plan && active.planSessionId
            ? {
                plan: { ...plan, sessions: plan.sessions.map((x) => (x.id === active.planSessionId ? { ...x, done: true, date } : x)) },
                planDirty: true,
              }
            : {}),
        });
        useDailyLog.getState().addWorkout({ exerciseId: active.exerciseId, durationMin: Math.max(1, Math.round(durationSec / 60)), kcal });
        return log.id;
      },

      setFeel: (logId, feel) => set((s) => ({ logs: s.logs.map((l) => (l.id === logId ? { ...l, feel, synced: false } : l)) })),
      markSynced: (ids) => set((s) => ({ logs: s.logs.map((l) => (ids.includes(l.id) ? { ...l, synced: true } : l)) })),
    }),
    persistOptions("training"),
  ),
);
