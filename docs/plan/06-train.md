# 06 — Train (التمارين)

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** HealthSync (Home، Exercise، Exercise Schedule، Plank Exercise)

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Train home | Search، الكاتيجوريز، Popular، Recommended حسب المستوى | [ ] | [ ] |
| Category / List | فلتر بالعضلة (Cardio، Legs، Back، Chest) + كروت (مدة، سعرات، مستوى) | [ ] | [ ] |
| Workout detail | صورة، وصف، ليستة التمارين، Start | [ ] | [ ] |
| Workout player | تايمر بحلقة، Exercise x/12، Pause / Stop / Next، Up next | [ ] | [ ] |
| Workout complete | ملخص (مدة، سعرات) + يتسجّل في اليوم | [ ] | [ ] |
| Schedule | اختيار يوم + وقت + Reminder | [ ] | [ ] |
| Workout history | التمارين اللي اتعملت | [ ] | [ ] |

## 💻 تفاصيل الكود

- [ ] Search + فلترة على الـ mock data
- [ ] Workout player: تايمر دقيق (يكمل لو الشاشة اتقفلت ورجعت)، pause/resume
- [ ] `expo-keep-awake` أثناء التمرين
- [ ] عند الانتهاء: `addWorkout()` في الـ DailyLog + زيادة هدف المية
- [ ] Schedule بيعمل reminder (يتربط في [10](10-profile-settings.md))
- [ ] lint + typecheck ✔
