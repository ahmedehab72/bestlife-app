# 07 — Water (تتبع المية)

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** Sipply (home، add-drink، drink-history، drink-detail، my-cups، goal-complete)

جزء من tab **Nutrition** (قسم Water). اللون المميز: Water `#5BA4C4`.

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Water home | حلقة/كوباية بتتملي، x من y ml، Quick add، سجل النهارده | [ ] | [ ] |
| Add drink (modal) | نوع المشروب، الكمية (preset + custom)، الوقت | [ ] | [ ] |
| Drink log | كل المشروبات + فلتر بالنوع + Today's mix | [ ] | [ ] |
| Drink detail | ترطيب، كافيين، سعرات، سكر، نصايح | [ ] | [ ] |
| My cups & bottles | الأكواب المحفوظة بأحجامها | [ ] | [ ] |
| Goal reached | احتفال لما الهدف يكتمل | [ ] | [ ] |

## 💻 تفاصيل الكود

- [ ] الكمية الفعلية = الكمية × نسبة الترطيب
- [ ] تتبع الكافيين اليومي (حد 400mg)
- [ ] Undo بعد الإضافة (Toast)
- [ ] حذف وتعديل مشروب من السجل (swipe)
- [ ] أنيميشن المية بتتملي (Reanimated)
- [ ] شاشة Goal reached تظهر مرة واحدة في اليوم
- [ ] lint + typecheck ✔
