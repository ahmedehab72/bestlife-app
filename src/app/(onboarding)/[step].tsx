import { Redirect, useLocalSearchParams, useRouter } from "expo-router";

import { useOnboardingDraft } from "@/features/onboarding/draft";
import { StepShell, TOTAL_STEPS } from "@/features/onboarding/step-shell";
import { NotificationsActions, STEPS } from "@/features/onboarding/steps";

export default function OnboardingStep() {
  const router = useRouter();
  const { step } = useLocalSearchParams<{ step: string }>();
  const n = Number(step);
  const config = STEPS[n - 1];
  const draft = useOnboardingDraft();

  if (!config) return <Redirect href="/start" />;

  const next = () => {
    if (n >= TOTAL_STEPS) router.push("/plan-ready");
    else router.push({ pathname: "/[step]", params: { step: String(n + 1) } });
  };

  const { Component } = config;

  return (
    <StepShell
      step={n}
      title={config.title}
      subtitle={config.subtitle}
      scroll={!config.fixed}
      custom={config.custom}
      disabled={config.valid ? !config.valid(draft) : false}
      onNext={next}
    >
      <Component />
      {config.custom ? <NotificationsActions onDone={next} /> : null}
    </StepShell>
  );
}
