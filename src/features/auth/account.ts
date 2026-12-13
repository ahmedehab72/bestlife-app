import { create } from "zustand";

/** In-memory name/email of the signed-in account (filled by auth-sync, used by onboarding). */
export const useAccount = create<{ name: string; email: string; set: (v: { name: string; email: string }) => void }>(
  (set) => ({ name: "", email: "", set: (v) => set(v) }),
);
