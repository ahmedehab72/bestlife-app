import { useRouter } from "expo-router";
import { useState } from "react";

import { Button, Header, Screen, useToast } from "@/components/ui";
import { PasswordInput } from "@/features/auth/password-input";
import { changePassword } from "@/features/auth/auth-api";
import { validatePassword } from "@/features/auth/validation";

export default function ChangePassword() {
  const router = useRouter();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e = {
      current: current ? undefined : "Enter your current password",
      next: validatePassword(next),
      confirm: confirm === next ? undefined : "Passwords don't match",
    };
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    setLoading(true);
    const res = await changePassword(current, next);
    if (!res.ok) {
      setErrors({ current: res.message });
      setLoading(false);
      return;
    }
    toast.show({ message: "Password updated" });
    router.back();
  };

  return (
    <Screen className="gap-5" footer={<Button label="Update password" block loading={loading} onPress={submit} />}>
      <Header title="Change password" />
      <PasswordInput label="Current password" value={current} onChangeText={setCurrent} error={errors.current} />
      <PasswordInput label="New password" placeholder="At least 8 characters" value={next} onChangeText={setNext} error={errors.next} />
      <PasswordInput label="Confirm new password" value={confirm} onChangeText={setConfirm} error={errors.confirm} />
    </Screen>
  );
}
