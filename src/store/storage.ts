import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { createJSONStorage, type PersistOptions } from "zustand/middleware";

/** Shared persist config: JSON in AsyncStorage under a `bestlife:` key prefix. */
export function persistOptions<T, P = T>(
  name: string,
  extra?: Partial<PersistOptions<T, P>>,
): PersistOptions<T, P> {
  return {
    name: `bestlife:${name}`,
    storage: createJSONStorage(() => AsyncStorage),
    ...extra,
  } as PersistOptions<T, P>;
}

type Persisted = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
  };
};

/** True once every given persisted store has loaded from disk. */
export function useStoresHydrated(stores: Persisted[]): boolean {
  return useSyncExternalStore(
    (notify) => {
      const unsubs = stores.map((s) => s.persist.onFinishHydration(notify));
      return () => unsubs.forEach((u) => u());
    },
    () => stores.every((s) => s.persist.hasHydrated()),
    () => false,
  );
}
