# 04 — Auth

**الحالة:** 🎨 — (اتبنت مباشرة بالكود) · 💻 🟡 (lint/tsc عدّوا — فاضل تجربة الـ flow على الموبايل)
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** HealthSync (Landing، Login، Create Account، Reset Password، Verify) + Sipply (splash، welcome، allow-notifications)

> Mock: أي إيميل وباسورد صالحين بيدخلوا. الـ OTP الصح `1234`. جوجل/فيسبوك شكل بس.

## الشاشات

| الشاشة | 🎨 | 💻 |
|---|---|---|
| Splash (اللوجو) | — | [x] |
| Welcome (Get started / I have an account) | — | [x] |
| Login (إيميل + باسورد + Forgot + Social) | — | [x] |
| Sign up (الاسم + الإيميل + الموبايل + الباسورد + الموافقة على الشروط) | — | [x] |
| Verify OTP (4 أرقام + NumPad + Resend بعدّاد) | — | [x] |
| Forgot password (إيميل → Send reset link) | — | [x] |
| Reset link sent (تأكيد) | — | [x] |

## 💻 تفاصيل الكود

- [x] Validation: إيميل صحيح، باسورد ≥ 8، الأسماء مش فاضية
- [x] رسائل الخطأ تحت كل field
- [x] Loading state على الزرار
- [x] عدّاد الـ Resend (30 ثانية)
- [x] Splash: `expo-splash-screen` + اللوجو
- [x] بعد الـ Sign up → Verify → Onboarding
- [x] بعد الـ Login → Today
- [x] lint + typecheck ✔
- [ ] تجربة الـ flow على الموبايل

## ملاحظات

- الكود في `src/app/(auth)/` و `src/features/auth/`. الـ Splash بيتعرض ~1.6 ثانية ثم Welcome.
- Splash الـ native (`expo-splash-screen`) لسه بالأيقونة الافتراضية — مربوط بتصدير الأيقونات في 00.
- Login لمستخدم جديد على الجهاز بيعمل بروفايل تجريبي ويدخل Today؛ Sign up → Verify (`1234`) → Onboarding.
- Sign out بقى بيفضّل البيانات على الجهاز (بس بيخرج من الجلسة).
