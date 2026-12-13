const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateEmail = (v: string) =>
  !v.trim() ? "Email is required" : EMAIL_RE.test(v.trim()) ? undefined : "Enter a valid email";

/** Login accepts either an email or a phone number. */
export const validateEmailOrPhone = (v: string) => {
  if (!v.trim()) return "Email or phone is required";
  return EMAIL_RE.test(v.trim()) || /^\+?[0-9\s-]{8,15}$/.test(v.trim()) ? undefined : "Enter a valid email or phone";
};

export const validatePassword = (v: string) =>
  !v ? "Password is required" : v.length < 8 ? "Use at least 8 characters" : undefined;

export const validateName = (v: string) => (v.trim() ? undefined : "Name is required");

/** Optional field, but if filled it must look like a phone number. */
export const validatePhone = (v: string) =>
  v.trim() && !/^\+?[0-9\s-]{8,15}$/.test(v.trim()) ? "Enter a valid phone number" : undefined;

/** Mock verification code accepted by the Verify screen. */
export const MOCK_OTP = "1234";

/** Fake network latency so loading states are visible. */
export const fakeRequest = (ms = 900) => new Promise<void>((resolve) => setTimeout(resolve, ms));
