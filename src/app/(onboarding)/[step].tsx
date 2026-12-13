import { Redirect, useLocalSearchParams, useRouter } from "expo-router";

import { useOnboardingDraft } from "@/features/onboarding/draft";
import { StepShell, TOTAL_STEPS } from "@/features/onboarding/step-shell";
import { STEPS } from "@/features/onboarding/steps";

export default function OnboardingStep() {
  const router = useRouter();
  const { step } = useLocalSearchParams<{ step: string }>();
  const n = Number(step);
  const config = STEPS[n - 1];
  const draft = useOnboardingDraft();

  if (!config) return <Redirect href={{ pathname: "/[step]", params: { step: "1" } }} />;

  const next = () => {
    if (n >= TOTAL_STEPS) router.push("/plan-ready");
    else router.push({ pathname: "/[step]", params: { step: String(n + 1) } });
  };

  const { Component } = config;
  const nextLabel = n >= TOTAL_STEPS ? "Finish Steps" : "Next Step";

  return (
    <StepShell
      step={n}
      title={config.title}
      scroll={!config.fixed}
      noFooter={n >= 3 && n <= 5}
      disabled={config.valid ? !config.valid(draft) : false}
      onNext={next}
    >
      <Component onNext={next} nextLabel={nextLabel} />
    </StepShell>
  );
}
