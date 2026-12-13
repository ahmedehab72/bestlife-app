import { useRouter } from "expo-router";
import { Mail } from "lucide-react-native";
import { useState } from "react";

import { Button, Input } from "@/components/ui";
import { AuthShell } from "@/features/auth/auth-shell";
import { sendPasswordReset } from "@/features/auth/auth-api";
import { validateEmail } from "@/features/auth/validation";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const err = validateEmail(email);
    setError(err);
    if (err) return;
    setLoading(true);
    const res = await sendPasswordReset(email);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    router.replace({ pathname: "/reset-sent", params: { email: email.trim() } });
  };

  return (
    <AuthShell title="Forgot password?" subtitle="Enter your email and we'll send you a link to reset it.">
      <Input
        label="Email"
        icon={Mail}
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        error={error}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />
      <Button label="Send reset link" block loading={loading} onPress={submit} />
    </AuthShell>
  );
}
