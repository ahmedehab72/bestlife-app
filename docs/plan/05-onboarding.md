# 05 — Onboarding

**الحالة:** 🎨 — (اتبنت مباشرة بالكود) · 💻 🟡 (lint/tsc عدّوا — فاضل تجربة الـ flow على الموبايل)
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)، [04](04-auth.md)
**المرجع:** HealthSync (Step 1–7، Start) + Sipply (setup-weight، setup-activity، setup-wake-sleep، setup-daily-goal، allow-notifications، plan-ready)

Wizard واحد بيجمع كل اللي محتاجينه للتمارين والمية والأكل. كل خطوة فيها: progress (x/12) + back + Skip + Continue.

## الخطوات

| # | الخطوة | الإدخال | 🎨 | 💻 |
|---|---|---|---|---|
| 1 | الاهتمامات | اختيار متعدد: Walking، Running، Cycling، Yoga، Gym، Meal plan، Hydration | — | [x] |
| 2 | العمر | Wheel picker | — | [x] |
| 3 | الوزن الحالي | NumPad + kg/lb | — | [x] |
| 4 | الوزن المستهدف | NumPad + kg/lb | — | [x] |
| 5 | الطول | NumPad + cm/ft | — | [x] |
| 6 | مستوى النشاط | Mostly sitting / Lightly active / Active / Very active | — | [x] |
| 7 | مستوى اللياقة | Beginner / Intermediate / Advanced | — | [x] |
| 8 | الهدف | Lose weight / Gain muscle / Improve fitness / Stay healthy | — | [x] |
| 9 | الصحيان والنوم | Time pickers | — | [x] |
| 10 | هدف المية | محسوب تلقائي + اختيارات (Easy / Recommended / Active / Athlete) | — | [x] |
| 11 | هدف السعرات والماكروز | محسوب تلقائي + تعديل | — | [x] |
| 12 | الإشعارات | Allow / Not now | — | [x] |
| ✓ | Your plan is ready | ملخص كل الأهداف + Start | — | [x] |

## 💻 تفاصيل الكود

- [x] Route ديناميكي `(onboarding)/[step].tsx` + config array للخطوات
- [x] State مؤقت للإجابات، يتحفظ في `useUser` / `useGoals` في الآخر
- [x] Skip = قيمة افتراضية معقولة
- [x] حساب الأهداف من `src/lib/goals.ts`
- [x] أنيميشن انتقال بين الخطوات
- [x] lint + typecheck ✔
- [ ] تجربة الـ flow على الموبايل

## ملاحظات

- الكود في `src/features/onboarding/` والـ routes في `src/app/(onboarding)/`: `start` (ترحيب) ← `[step]` (1–12) ← `plan-ready`.
- الإجابات في `useOnboardingDraft` (في الذاكرة) وليها قيم افتراضية، فالـ Skip بيسيب الافتراضي. بتتحفظ في `useUser`/`useGoals` لما تدوس Start.
- **النوع (ذكر/أنثى)** اتضاف في خطوة العمر لأن معادلة السعرات محتاجاه.
- النشاط: 4 اختيارات بتتحول لـ sedentary / light / moderate / active. الهدف "Gain muscle" بيتحول لـ gain، و"Improve fitness" و"Stay healthy" لـ maintain.
- الوزن والطول بيتخزنوا metric (kg/cm) وبتقدر تبدّل لـ lb/ft؛ الطول بالقدم بيظهر معاه "≈ 5 ft 7 in".
- هدف المية: 4 اختيارات (×0.85 / ×1 / ×1.15 / ×1.3 من المحسوب). السعرات: ± 50 kcal من المحسوب، والماكروز بتتحسب تاني.
- الإشعارات: بتحفظ الاختيار بس، الصلاحية الفعلية (expo-notifications) في خطوة 10.
