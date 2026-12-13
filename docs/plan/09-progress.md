# 09 — Progress

**الحالة:** 🎨 — (اتبنت مباشرة بالكود) · 💻 🟡 (lint/tsc عدّوا — فاضل مراجعة على الموبايل)
**يعتمد على:** [02](02-app-foundation.md)، [06](06-train.md)، [07](07-water.md)، [08](08-food.md)
**المرجع:** HealthSync (Dashboard) + Sipply (stats-weekly، streak، achievements، health-hub)

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Dashboard | Today / Week / Month — خطوات، نبض، سعرات، نوم، مية، تمارين | — | [x] |
| Stats — Water | Bar chart أسبوعي، متوسط، % أيام الهدف | — | [x] |
| Stats — Food | سعرات وماكروز على مدار الأسبوع | — | [x] |
| Stats — Train | دقايق تمرين، سعرات محروقة، عدد التمارين | — | [x] |
| Weight progress | الوزن الحالي → المستهدف + chart | — | [x] |
| Streak | عدد الأيام + الأسبوع | — | [x] |
| Achievements | Badges (مفتوحة / مقفولة) | — | [x] |

## 💻 تفاصيل الكود

- [x] مكتبة charts (أو SVG مخصص)
- [x] Aggregation من الـ DailyLog (يوم / أسبوع / شهر)
- [x] حساب الـ streak (يوم = حققت هدف المية + الأكل في الحدود + تمرين أو خطوات)
- [x] قواعد الـ Achievements (mock)
- [x] lint + typecheck ✔
- [ ] مراجعة على الموبايل

## ملاحظات

- Dashboard في `(tabs)/progress.tsx` (Today / Week / Month: متوسط اليوم) + شاشات `stats/[kind]` (water | food | train)، `weight`، `streak`، `achievements`.
- الـ charts: بدون مكتبة — `BarChart` من Views و`WeightChart` بـ react-native-svg (`src/features/progress/`). الـ aggregation في `src/lib/stats.ts`.
- **الـ streak اتغيّر** حسب الخطة: اليوم يُحسب لو المية ≥ 80% من الهدف + السعرات في الحدود (≤ الهدف + المحروق + 10%) + تمرين أو ≥ 70% من هدف الخطوات (`dayQualifies` في `selectors.ts`).
- الـ Achievements: 9 badges بقواعد mock في `src/lib/achievements.ts`.
- الوزن: سجل الوزن في `usePrefs.weightLog` (بيبدأ من وزن الـ onboarding). تسجيل وزن جديد بيحدّث وزن المستخدم **من غير** ما يعيد حساب الأهداف (ده من Edit profile).
- الداتا الوهمية لآخر 30 يوم اتعدّلت شوية (مية أكتر) عشان الـ streak يبان؛ تظهر بعد مسح بيانات التطبيق أو Reset.
