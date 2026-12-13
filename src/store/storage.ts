import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { createJSONStorage, type PersistOptions } from "zustand/middleware";

const noopStorage = {
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {},
};

/** Shared persist config: JSON in AsyncStorage under a `bestlife:` key prefix. */
export function persistOptions<T, P = T>(
  name: string,
  extra?: Partial<PersistOptions<T, P>>,
): PersistOptions<T, P> {
  return {
    name: `bestlife:${name}`,
    // Web server render (Node) has no `window`, which AsyncStorage needs: skip persistence there.
    storage: createJSONStorage(() => (typeof window === "undefined" && Platform.OS === "web" ? noopStorage : AsyncStorage)),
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
