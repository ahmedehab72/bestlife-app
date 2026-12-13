import { Redirect } from "expo-router";

/** Entry point of onboarding: straight to step 1. */
export default function OnboardingIndex() {
  return <Redirect href={{ pathname: "/[step]", params: { step: "1" } }} />;
}
