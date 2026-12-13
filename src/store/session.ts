import { create } from "zustand";
import { persist } from "zustand/middleware";

import { persistOptions } from "./storage";

type SessionState = {
  isSignedIn: boolean;
  onboardingDone: boolean;
  signIn: () => void;
  completeOnboarding: () => void;
  signOut: () => void;
};

/** Drives the redirect logic in the root layout (auth → onboarding → tabs). */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      isSignedIn: false,
      onboardingDone: false,
      signIn: () => set({ isSignedIn: true }),
      completeOnboarding: () => set({ onboardingDone: true }),
      signOut: () => set({ isSignedIn: false, onboardingDone: false }),
    }),
    persistOptions("session"),
  ),
);
