import { useEffect, useState } from "react";
import { View } from "react-native";

import { Button, NumPad, OTPInput, Screen, Header, Text } from "@/components/ui";
import { completeSignUp } from "@/features/auth/login-flow";
import { usePendingSignup } from "@/features/auth/pending-signup";
import { fakeRequest, MOCK_OTP } from "@/features/auth/validation";
import { haptics } from "@/lib/haptics";

const RESEND_SECONDS = 30;

export default function Verify() {
  const { name, email } = usePendingSignup();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async (value: string) => {
    setLoading(true);
    await fakeRequest(700);
    if (value === MOCK_OTP) {
      haptics.success();
      completeSignUp(name, email); // flips the root guard → onboarding
    } else {
      haptics.error();
      setError(true);
      setLoading(false);
    }
  };

  const onDigit = (d: string) => {
    if (loading || code.length >= 4) return;
    const next = code + d;
    setError(false);
    setCode(next);
    if (next.length === 4) void verify(next);
  };

  const resend = () => {
    setCode("");
    setError(false);
    setSeconds(RESEND_SECONDS);
  };

  return (
    <Screen scroll={false}>
      <Header />
      <View className="mb-8 mt-2 gap-2">
        <Text variant="h1">Verify your email</Text>
        <Text tone="muted">
          We sent a 4-digit code to {email || "your email"}. (Demo code: {MOCK_OTP})
        </Text>
      </View>

      <View className="gap-3">
        <OTPInput value={code} error={error} />
        <Text variant="bodySm" tone={error ? "danger" : "muted"} className="text-center">
          {error ? "That code isn't right. Try again." : loading ? "Verifying…" : " "}
        </Text>
      </View>

      <View className="mt-4 items-center">
        {seconds > 0 ? (
          <Text tone="muted">Resend code in 0:{String(seconds).padStart(2, "0")}</Text>
        ) : (
          <Button label="Resend code" variant="ghost" size="sm" onPress={resend} />
        )}
      </View>

      <View className="flex-1" />
      <NumPad hideDecimal onDigit={onDigit} onBackspace={() => !loading && setCode((c) => c.slice(0, -1))} className="pb-2" />
    </Screen>
  );
}
