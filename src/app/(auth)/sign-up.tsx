import { Link, useRouter } from "expo-router";
import { Mail, Phone, User } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { Button, Checkbox, Input, Text } from "@/components/ui";
import { AuthShell } from "@/features/auth/auth-shell";
import { PasswordInput } from "@/features/auth/password-input";
import { usePendingSignup } from "@/features/auth/pending-signup";
import { SocialButtons } from "@/features/auth/social-buttons";
import {
  fakeRequest,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from "@/features/auth/validation";

type Errors = { name?: string; email?: string; phone?: string; password?: string; terms?: string };

export default function SignUp() {
  const router = useRouter();
  const setPending = usePendingSignup((s) => s.set);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: Errors = {
      name: validateName(name),
      email: validateEmail(email),
      phone: validatePhone(phone),
      password: validatePassword(password),
      terms: agreed ? undefined : "Please accept the terms to continue",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setLoading(true);
    await fakeRequest();
    setLoading(false);
    setPending({ name: name.trim(), email: email.trim() });
    router.push("/verify");
  };

  return (
    <AuthShell title="Create account" subtitle="Start building habits that stick.">
      <Input label="Full name" icon={User} placeholder="Your name" value={name} onChangeText={setName} error={errors.name} autoComplete="name" />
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
      <Input
        label="Mobile (optional)"
        icon={Phone}
        placeholder="+20 100 000 0000"
        value={phone}
        onChangeText={setPhone}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <PasswordInput
        label="Password"
        placeholder="At least 8 characters"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoComplete="new-password"
      />
      <View className="gap-2">
        <Checkbox checked={agreed} onChange={setAgreed} label="I agree to the Terms & Privacy Policy" />
        {errors.terms ? (
          <Text variant="bodySm" tone="danger">
            {errors.terms}
          </Text>
        ) : null}
      </View>
      <Button label="Create account" block loading={loading} onPress={submit} />
      <SocialButtons />
      <View className="flex-row justify-center gap-1">
        <Text tone="muted">Already have an account?</Text>
        <Link href="/login">
          <Text variant="label" tone="accent">
            Log in
          </Text>
        </Link>
      </View>
    </AuthShell>
  );
}
