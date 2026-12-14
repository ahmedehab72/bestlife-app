import { useMemo } from "react";

import { usePrefs } from "@/store/prefs";
import { useProgress } from "@/store/progress";
import { useUser } from "@/store/user";
import type { Checkin } from "@/types";

export type JourneyEntry = Checkin & { /** kg change since the previous weigh-in (negative = lost). */ delta?: number };

/** Everything the Home card and the Progress journey need: entries, weights, goal progress and first/latest photos. */
export function useJourney() {
  const checkins = useProgress((s) => s.checkins);
  const weightLog = usePrefs((s) => s.weightLog);
  const user = useUser((s) => s.user);

  return useMemo(() => {
    const oldestFirst = [...checkins].reverse();
    let last: number | undefined;
    const withDelta = new Map<string, number | undefined>();
    for (const c of oldestFirst) {
      if (c.kg == null) continue;
      withDelta.set(c.id, last == null ? undefined : Math.round((c.kg - last) * 10) / 10);
      last = c.kg;
    }
    const entries: JourneyEntry[] = checkins.map((c) => ({ ...c, delta: withDelta.get(c.id) }));

    const series = weightLog.length ? weightLog.map((w) => w.kg) : user ? [user.weightKg] : [];
    const current = series.length ? series[series.length - 1] : (user?.weightKg ?? 0);
    const start = series.length ? series[0] : current;
    const target = user?.targetWeightKg ?? current;
    const total = Math.abs(start - target);
    const toGoal = total === 0 ? 1 : Math.min(1, Math.max(0, 1 - Math.abs(current - target) / total));

    const photos = oldestFirst.filter((c) => c.photoUri || c.photoPath);
    return {
      entries,
      series,
      current,
      start,
      target,
      /** kg changed since the first recorded weight (negative = lost). */
      change: Math.round((current - start) * 10) / 10,
      toGoal,
      firstPhoto: photos[0] as Checkin | undefined,
      latestPhoto: photos.length > 1 ? (photos[photos.length - 1] as Checkin) : undefined,
      lastDate: checkins[0]?.date as string | undefined,
    };
  }, [checkins, weightLog, user]);
}
