# 06 — Train (التمارين)

**الحالة:** 🎨 — (اتبنت مباشرة بالكود) · 💻 🟡 (lint/tsc عدّوا — فاضل مراجعة على الموبايل)
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** HealthSync (Home، Exercise، Exercise Schedule، Plank Exercise)

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Train home | Search، الكاتيجوريز، Popular، Recommended حسب المستوى | — | [x] |
| Category / List | فلتر بالعضلة (Cardio، Legs، Back، Chest) + كروت (مدة، سعرات، مستوى) | — | [x] |
| Workout detail | صورة، وصف، ليستة التمارين، Start | — | [x] |
| Workout player | تايمر بحلقة، Exercise x/12، Pause / Stop / Next، Up next | — | [x] |
| Workout complete | ملخص (مدة، سعرات) + يتسجّل في اليوم | — | [x] |
| Schedule | اختيار يوم + وقت + Reminder | — | [x] |
| Workout history | التمارين اللي اتعملت | — | [x] |

## 💻 تفاصيل الكود

- [x] Search + فلترة على الـ mock data
- [x] Workout player: تايمر دقيق (يكمل لو الشاشة اتقفلت ورجعت)، pause/resume
- [x] `expo-keep-awake` أثناء التمرين
- [x] عند الانتهاء: `addWorkout()` في الـ DailyLog + زيادة هدف المية
- [x] Schedule بيعمل reminder (يتربط في [10](10-profile-settings.md))
- [x] lint + typecheck ✔
- [ ] مراجعة على الموبايل

## ملاحظات

- الشاشات: `(tabs)/train.tsx` (Train home)، `category/[id]`، `workout/[id]/` (detail ← player ← complete)، `schedule`، `workout-history`.
- الـ player بيحسب الوقت من `Date.now()` (`features/train/use-workout-clock.ts`) فيكمل صح لو الشاشة اتقفلت. الـ Stop بيسأل: Keep going / Discard / Save progress.
- محتوى التمرين (الحركات) متولّد من `data/routines.ts` عشان مفيش داتا حقيقية: حركات شغل/راحة بتجمع مدة التمرين.
- التمرين بيتسجّل لما تدوس "Save to today" في شاشة الإكمال، وفيها +مية حسب المدة (هدف المية بيزيد تلقائي).
- الـ Schedule بيحفظ اليوم والوقت و"Remind me" (في `usePrefs`)؛ الإشعار الفعلي في خطوة 10.
- `expo-keep-awake` اتضافت.
