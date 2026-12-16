import { Link } from "expo-router";
import { Image } from "expo-image";
import { Mail, Phone, User } from "lucide-react-native";
import { useState } from "react";
import { Linking, Pressable, View } from "react-native";

import { Button, Checkbox, Icon, Input, Text } from "@/components/ui";
import { AuthShell } from "@/features/auth/auth-shell";
import { PasswordInput } from "@/features/auth/password-input";
import { signUp } from "@/features/auth/auth-api";
import { AvatarPicker } from "@/features/profile/avatar";
import { SocialButtons } from "@/features/auth/social-buttons";
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from "@/features/auth/validation";
import { useAvatar, type PickedPhoto } from "@/store/avatar";

/** Public website that hosts the Terms and Privacy pages (set EXPO_PUBLIC_WEB_URL after deploying the web project). */
const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL?.replace(/\/$/, "");

type Errors = { form?: string; notice?: string; name?: string; email?: string; phone?: string; password?: string; terms?: string };

export default function SignUp() {
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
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
    // There is no account to upload to yet: auth-sync picks the photo up once this email signs in.
    useAvatar.setState({ signUp: photo ? { ...photo, email: email.trim().toLowerCase() } : null });
    const res = await signUp({ name, email, phone, password });
    setLoading(false);
    if (!res.ok) {
      useAvatar.setState({ signUp: null });
      setErrors({ form: res.message });
    } else if (res.needsConfirmation) {
      setErrors({ notice: "Account created. Check your email to confirm it, then log in." });
    }
    // With a session, the auth listener moves on to onboarding.
  };

  return (
    <AuthShell title="Create account" subtitle="Start building habits that stick.">
      <AvatarPicker
        hasPhoto={photo !== null}
        hint="Add a photo (optional)"
        onPick={setPhoto}
        onRemove={() => setPhoto(null)}
        preview={
          <View className="size-24 items-center justify-center overflow-hidden rounded-full bg-pink">
            {photo ? <Image source={{ uri: photo.uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" /> : <Icon icon={User} size={36} />}
          </View>
        }
      />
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
        {WEB_URL ? (
          <View className="flex-row gap-4 pl-9">
            <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`${WEB_URL}/terms`)}>
              <Text variant="label" tone="accent">
                Terms of Use
              </Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`${WEB_URL}/privacy`)}>
              <Text variant="label" tone="accent">
                Privacy Policy
              </Text>
            </Pressable>
          </View>
        ) : null}
        {errors.terms ? (
          <Text variant="bodySm" tone="danger">
            {errors.terms}
          </Text>
        ) : null}
      </View>
      {errors.form ? (
        <Text variant="bodySm" tone="danger">
          {errors.form}
        </Text>
      ) : null}
      {errors.notice ? <Text variant="bodySm">{errors.notice}</Text> : null}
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
