import { create } from "zustand";
import { persist } from "zustand/middleware";

import { persistOptions } from "./storage";

type SessionState = {
  isSignedIn: boolean;
  onboardingDone: boolean;
  signIn: () => void;
  completeOnboarding: () => void;
  signOut: () => void;
  /** Called when a brand-new account is created, so onboarding runs again. */
  resetOnboarding: () => void;
};

/** Drives the redirect logic in the root layout (auth → onboarding → tabs). */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      isSignedIn: false,
      onboardingDone: false,
      signIn: () => set({ isSignedIn: true }),
      completeOnboarding: () => set({ onboardingDone: true }),
      signOut: () => set({ isSignedIn: false }),
      resetOnboarding: () => set({ onboardingDone: false }),
    }),
    persistOptions("session"),
  ),
);
