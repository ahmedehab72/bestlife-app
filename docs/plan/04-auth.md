# 04 — Auth

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** HealthSync (Landing، Login، Create Account، Reset Password، Verify) + Sipply (splash، welcome، allow-notifications)

> Mock: أي إيميل وباسورد صالحين بيدخلوا. الـ OTP الصح `1234`. جوجل/فيسبوك شكل بس.

## الشاشات

| الشاشة | 🎨 | 💻 |
|---|---|---|
| Splash (اللوجو) | [ ] | [ ] |
| Welcome (Get started / I have an account) | [ ] | [ ] |
| Login (إيميل + باسورد + Forgot + Social) | [ ] | [ ] |
| Sign up (الاسم + الإيميل + الموبايل + الباسورد + الموافقة على الشروط) | [ ] | [ ] |
| Verify OTP (4 أرقام + NumPad + Resend بعدّاد) | [ ] | [ ] |
| Forgot password (إيميل → Send reset link) | [ ] | [ ] |
| Reset link sent (تأكيد) | [ ] | [ ] |

## 💻 تفاصيل الكود

- [ ] Validation: إيميل صحيح، باسورد ≥ 8، الأسماء مش فاضية
- [ ] رسائل الخطأ تحت كل field
- [ ] Loading state على الزرار
- [ ] عدّاد الـ Resend (30 ثانية)
- [ ] Splash: `expo-splash-screen` + اللوجو
- [ ] بعد الـ Sign up → Verify → Onboarding
- [ ] بعد الـ Login → Today
- [ ] lint + typecheck ✔
