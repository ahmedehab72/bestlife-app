import type { User } from "@/types";

/** Placeholder profile used until the Onboarding flow (docs/plan/05) collects the real one. */
export const DEMO_USER: User = {
  name: "Sara",
  email: "sara@example.com",
  sex: "female",
  age: 28,
  weightKg: 62,
  heightCm: 165,
  goal: "maintain",
  goalFocus: "healthy",
  interests: ["hydration", "yoga"],
  targetWeightKg: 60,
  notifications: true,
  activity: "moderate",
  level: "beginner",
  wakeTime: "07:00",
  sleepTime: "23:00",
};
