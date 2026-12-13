import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Timestamp-based workout clock: elapsed time is computed from `Date.now()`, so it stays
 * correct when the app is backgrounded or the screen locks (an interval only refreshes the UI).
 */
export function useWorkoutClock(totalMs: number) {
  const acc = useRef(0);
  const runStart = useRef<number | null>(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);

  const read = useCallback(() => {
    const live = runStart.current === null ? 0 : Date.now() - runStart.current;
    return Math.min(totalMs, acc.current + live);
  }, [totalMs]);

  useEffect(() => {
    const id = setInterval(() => setElapsed(read()), 200);
    return () => clearInterval(id);
  }, [read]);

  const pause = useCallback(() => {
    acc.current = read();
    runStart.current = null;
    setElapsed(acc.current);
    setRunning(false);
  }, [read]);

  const resume = useCallback(() => {
    runStart.current = Date.now();
    setRunning(true);
  }, []);

  /** Jump to an absolute point in the workout (used by "Next"). */
  const seek = useCallback(
    (ms: number) => {
      acc.current = Math.min(totalMs, ms);
      if (runStart.current !== null) runStart.current = Date.now();
      setElapsed(acc.current);
    },
    [totalMs],
  );

  return { elapsed, running, pause, resume, seek };
}
