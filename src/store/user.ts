import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { User } from "@/types";

import { persistOptions } from "./storage";

type UserState = {
  user: User | null;
  setUser: (user: User) => void;
  updateUser: (patch: Partial<User>) => void;
  clear: () => void;
};

export const useUser = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      updateUser: (patch) => set((s) => (s.user ? { user: { ...s.user, ...patch } } : s)),
      clear: () => set({ user: null }),
    }),
    persistOptions("user"),
  ),
);
