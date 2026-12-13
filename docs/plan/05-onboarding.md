# 05 — Onboarding

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)، [04](04-auth.md)
**المرجع:** HealthSync (Step 1–7، Start) + Sipply (setup-weight، setup-activity، setup-wake-sleep، setup-daily-goal، allow-notifications، plan-ready)

Wizard واحد بيجمع كل اللي محتاجينه للتمارين والمية والأكل. كل خطوة فيها: progress (x/12) + back + Skip + Continue.

## الخطوات

| # | الخطوة | الإدخال | 🎨 | 💻 |
|---|---|---|---|---|
| 1 | الاهتمامات | اختيار متعدد: Walking، Running، Cycling، Yoga، Gym، Meal plan، Hydration | [ ] | [ ] |
| 2 | العمر | Wheel picker | [ ] | [ ] |
| 3 | الوزن الحالي | NumPad + kg/lb | [ ] | [ ] |
| 4 | الوزن المستهدف | NumPad + kg/lb | [ ] | [ ] |
| 5 | الطول | NumPad + cm/ft | [ ] | [ ] |
| 6 | مستوى النشاط | Mostly sitting / Lightly active / Active / Very active | [ ] | [ ] |
| 7 | مستوى اللياقة | Beginner / Intermediate / Advanced | [ ] | [ ] |
| 8 | الهدف | Lose weight / Gain muscle / Improve fitness / Stay healthy | [ ] | [ ] |
| 9 | الصحيان والنوم | Time pickers | [ ] | [ ] |
| 10 | هدف المية | محسوب تلقائي + اختيارات (Easy / Recommended / Active / Athlete) | [ ] | [ ] |
| 11 | هدف السعرات والماكروز | محسوب تلقائي + تعديل | [ ] | [ ] |
| 12 | الإشعارات | Allow / Not now | [ ] | [ ] |
| ✓ | Your plan is ready | ملخص كل الأهداف + Start | [ ] | [ ] |

## 💻 تفاصيل الكود

- [ ] Route ديناميكي `(onboarding)/[step].tsx` + config array للخطوات
- [ ] State مؤقت للإجابات، يتحفظ في `useUser` / `useGoals` في الآخر
- [ ] Skip = قيمة افتراضية معقولة
- [ ] حساب الأهداف من `src/lib/goals.ts`
- [ ] أنيميشن انتقال بين الخطوات
- [ ] lint + typecheck ✔
