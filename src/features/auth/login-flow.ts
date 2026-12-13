import { DEMO_USER } from "@/data/demo-user";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
import { useUser } from "@/store/user";

/** Mock login: any valid credentials work. A returning user goes straight to Today. */
export function completeLogin(email: string) {
  if (!useUser.getState().user) {
    // No profile on this device yet — give the mock account a default one.
    const user = { ...DEMO_USER, email: email.trim() };
    useUser.getState().setUser(user);
    useGoals.getState().recalculate(user);
    useSession.getState().completeOnboarding();
  }
  useSession.getState().signIn();
}

/** Mock sign-up completion: fresh account → onboarding runs next. */
export function completeSignUp(name: string, email: string) {
  useUser.getState().clear();
  useGoals.getState().clear();
  useSession.getState().resetOnboarding();
  // Onboarding (step 05) fills the rest of the profile; keep what we know for it.
  useSession.getState().signIn();
  return { name, email };
}
