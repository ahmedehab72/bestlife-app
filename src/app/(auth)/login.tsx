import { Link } from "expo-router";
import { Mail } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { Button, Input, Text } from "@/components/ui";
import { AuthShell } from "@/features/auth/auth-shell";
import { completeLogin } from "@/features/auth/login-flow";
import { PasswordInput } from "@/features/auth/password-input";
import { SocialButtons } from "@/features/auth/social-buttons";
import { fakeRequest, validateEmailOrPhone, validatePassword } from "@/features/auth/validation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next = { email: validateEmailOrPhone(email), password: validatePassword(password) };
    setErrors(next);
    if (next.email || next.password) return;
    setLoading(true);
    await fakeRequest();
    completeLogin(email);
  };

  return (
    <AuthShell
      title={<>Welcome To <Text variant="h1" tone="accent">BestLife</Text></>}
      subtitle="Hello There, Please Sign In To Continue"
    >
      <Input
        label="Email Or Phone"
        icon={Mail}
        placeholder="you@example.com or phone"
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
