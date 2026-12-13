import { supabase } from "@/lib/supabase";

export type AuthResult = { ok: true; needsConfirmation?: boolean } | { ok: false; message: string };

/** Turns Supabase/network errors into short, friendly messages. */
function friendly(error: { message: string; code?: string; status?: number }): string {
  const m = error.message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Wrong email or password.";
  if (m.includes("already registered") || m.includes("already been registered")) return "This email already has an account. Try logging in.";
  if (m.includes("email not confirmed")) return "Please confirm your email first, then log in.";
  if (m.includes("rate limit") || error.status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("password") && m.includes("weak")) return "Choose a stronger password.";
  if (m.includes("network") || m.includes("fetch")) return "Can't reach the server. Check your connection.";
  return error.message;
}

export async function signUp(input: { name: string; email: string; phone?: string; password: string }): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { name: input.name.trim() } },
  });
  if (error) return { ok: false, message: friendly(error) };
  // Email confirmation enabled on the project → no session yet.
  if (!data.session) return { ok: true, needsConfirmation: true };
  if (input.phone?.trim() && data.user) {
    await supabase.from("profiles").update({ phone: input.phone.trim() }).eq("id", data.user.id);
  }
  return { ok: true };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? { ok: false, message: friendly(error) } : { ok: true };
}

export async function sendPasswordReset(email: string): Promise<AuthResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
  return error ? { ok: false, message: friendly(error) } : { ok: true };
}

/** Re-checks the current password, then sets the new one. */
export async function changePassword(current: string, next: string): Promise<AuthResult> {
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email) return { ok: false, message: "You're signed out. Please log in again." };
  const check = await supabase.auth.signInWithPassword({ email, password: current });
  if (check.error) return { ok: false, message: "Your current password is wrong." };
  const { error } = await supabase.auth.updateUser({ password: next });
  return error ? { ok: false, message: friendly(error) } : { ok: true };
}

export async function signOut() {
  await supabase.auth.signOut();
}
