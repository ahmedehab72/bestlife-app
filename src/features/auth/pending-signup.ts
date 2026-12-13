import { create } from "zustand";

/** In-memory (not persisted) data carried from Sign up → Verify. */
type PendingSignup = {
  name: string;
  email: string;
  set: (v: { name: string; email: string }) => void;
};

export const usePendingSignup = create<PendingSignup>((set) => ({
  name: "",
  email: "",
  set: (v) => set(v),
}));
