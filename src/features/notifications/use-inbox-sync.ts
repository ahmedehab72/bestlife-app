import { useEffect } from "react";
import { AppState } from "react-native";

import { useInbox } from "@/store/inbox";

/** Keeps the bell badge fresh: when the app starts and every time it comes back to the foreground (no realtime). */
export function useInboxSync(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const refresh = () =>
      void useInbox
        .getState()
        .refresh()
        .catch(() => {});
    refresh();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => sub.remove();
  }, [enabled]);
}
