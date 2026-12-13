import { create } from "zustand";
import { persist } from "zustand/middleware";

import { EXERCISES } from "@/data/exercises";
import type { Exercise } from "@/types";

import { persistOptions } from "./storage";

type CatalogState = {
  /** Exercise list. Starts as the bundled list; replaced by the server's catalogue when available. */
  exercises: Exercise[];
  setExercises: (list: Exercise[]) => void;
};

export const useCatalog = create<CatalogState>()(
  persist(
    (set) => ({
      exercises: EXERCISES,
      setExercises: (exercises) => set({ exercises }),
    }),
    persistOptions("catalog"),
  ),
);
