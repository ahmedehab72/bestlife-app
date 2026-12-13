import { create } from "zustand";
import { persist } from "zustand/middleware";

import { persistOptions } from "./storage";

type SessionState = {
  isSignedIn: boolean;
  onboardingDone: boolean;
  /** Supabase user id the local data belongs to. */
  userId: string | null;
  /** False until the saved session (and profile) has been checked at launch. Not persisted. */
  authReady: boolean;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  /** Signs out of Supabase; the auth listener then flips `isSignedIn`. */
  signOut: () => Promise<void>;
};

/** Drives the redirect logic in the root layout (auth → onboarding → tabs). Kept in sync by `auth-sync`. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      isSignedIn: false,
      onboardingDone: false,
      userId: null,
      authReady: false,
      completeOnboarding: () => set({ onboardingDone: true }),
      resetOnboarding: () => set({ onboardingDone: false }),
      signOut: async () => {
        const { signOut } = await import("@/features/auth/auth-api");
        await signOut();
      },
    }),
    persistOptions("session", {
      partialize: (s) => ({ isSignedIn: s.isSignedIn, onboardingDone: s.onboardingDone, userId: s.userId }) as never,
    }),
  ),
);
