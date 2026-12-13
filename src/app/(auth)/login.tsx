import { Link } from "expo-router";
import { Mail } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { Button, Input, Text } from "@/components/ui";
import { AuthShell } from "@/features/auth/auth-shell";
import { signIn } from "@/features/auth/auth-api";
import { PasswordInput } from "@/features/auth/password-input";
import { SocialButtons } from "@/features/auth/social-buttons";
import { validateEmail, validatePassword } from "@/features/auth/validation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(next);
    if (next.email || next.password) return;
    setLoading(true);
    const res = await signIn(email, password);
    if (!res.ok) {
      setErrors({ form: res.message });
      setLoading(false);
    }
    // On success the auth listener flips the root guard.
  };

  return (
    <AuthShell
      title={<>Welcome To <Text variant="h1" tone="accent">BestLife</Text></>}
      subtitle="Hello There, Please Sign In To Continue"
    >
      <Input
        label="Email"
        icon={Mail}
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />
      <PasswordInput
        label="Password"
        placeholder="At least 8 characters"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoComplete="current-password"
      />
      <View className="items-end">
        <Link href="/forgot-password">
          <Text variant="label" tone="accent">
            Forgot password?
          </Text>
        </Link>
      </View>
      {errors.form ? (
        <Text variant="bodySm" tone="danger">
          {errors.form}
        </Text>
      ) : null}
      <Button label="Login" block loading={loading} onPress={submit} />
      <SocialButtons />
      <View className="flex-row justify-center gap-1">
        <Text>Don&apos;t Have Account?</Text>
        <Link href="/sign-up">
          <Text variant="label" tone="accent">
            Register
          </Text>
        </Link>
      </View>
    </AuthShell>
  );
}
