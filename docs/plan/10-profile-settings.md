# 10 — Profile & Settings

**الحالة:** 🎨 — (اتبنت مباشرة بالكود) · 💻 🟡 (lint/tsc عدّوا — فاضل مراجعة على الموبايل)
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** HealthSync (Profile، Setting، Home 2 drawer) + Sipply (profile، edit-profile، settings، reminders، notifications)

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Profile | صورة، الاسم، الوزن/الطول/العمر، الأهداف، الـ streak، روابط | — | [x] |
| Edit profile | تعديل البيانات + إعادة حساب الأهداف | — | [x] |
| Goals | تعديل أهداف المية والسعرات والماكروز والخطوات | — | [x] |
| Settings | Units (kg/lb، ml/oz)، اللغة، تغيير الباسورد، Log out | — | [x] |
| Reminders | تذكيرات للمية والتمرين والوجبات — وقت + أيام + تفعيل | — | [x] |
| Notifications | ليستة الإشعارات (Today / Earlier) | — | [x] |
| Help & support | FAQ | — | [x] |

## 💻 تفاصيل الكود

- [x] Local notifications بـ `expo-notifications` للتذكيرات
- [x] تذكيرات المية بس في مواعيد الصحيان
- [x] Units بتتطبق على التطبيق كله
- [x] Log out بيمسح الـ session ويرجع للـ Auth
- [x] lint + typecheck ✔
- [ ] مراجعة على الموبايل

## ملاحظات

- Profile tab (صورة بالحرف الأول، قياساتك، الأهداف + streak، روابط) + شاشات: `edit-profile`، `goals`، `settings`، `change-password`، `reminders`، `notifications`، `help`.
- **التذكيرات:** `expo-notifications` (`src/lib/notifications.ts`). كل التغييرات (تذكيرات، Schedule بتاع التمارين، الصحيان/النوم) بتتزامن مع الـ OS من `useReminderSync` في الـ root layout. تذكير المية بيتكرر كل N ساعات بين الصحيان والنوم بس. الصلاحية بتتطلب عند تفعيل أول تذكير (أو من خطوة الـ onboarding الأخيرة).
- ⚠️ التذكيرات المحلية لازم تتجرّب على جهاز حقيقي (أو development build) — مش متأكد إنها بتشتغل في Expo Go على كل الأجهزة.
- **Units:** kg/lb و ml/oz في `useSettings`. اتطبّقت على: Today، Water (الكوباية، Quick add، القايمة، Add drink)، Drink log، Progress، Weight، Goals، Profile، Edit profile. شاشات تانية قليلة (زي تفاصيل المشروب وإدخال الكمية المخصصة) لسه بالـ ml.
- Edit profile بيعيد حساب الأهداف عند الحفظ. Goals بتعدّل كل هدف بـ ± وفيها "Reset to recommended".
- Log out بيمسح الجلسة بس (البيانات بتفضل على الجهاز) وبيرجّعك للـ Auth.
- شاشة Notifications ليستة mock (`data/notifications.ts`).
