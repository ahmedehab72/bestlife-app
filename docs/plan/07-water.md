# 07 — Water (تتبع المية)

**الحالة:** 🎨 — (اتبنت مباشرة بالكود) · 💻 🟡 (lint/tsc عدّوا — فاضل مراجعة على الموبايل)
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** Sipply (home، add-drink، drink-history، drink-detail، my-cups، goal-complete)

جزء من tab **Nutrition** (قسم Water). اللون المميز: Water `#5BA4C4`.

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Water home | حلقة/كوباية بتتملي، x من y ml، Quick add، سجل النهارده | — | [x] |
| Add drink (modal) | نوع المشروب، الكمية (preset + custom)، الوقت | — | [x] |
| Drink log | كل المشروبات + فلتر بالنوع + Today's mix | — | [x] |
| Drink detail | ترطيب، كافيين، سعرات، سكر، نصايح | — | [x] |
| My cups & bottles | الأكواب المحفوظة بأحجامها | — | [x] |
| Goal reached | احتفال لما الهدف يكتمل | — | [x] |

## 💻 تفاصيل الكود

- [x] الكمية الفعلية = الكمية × نسبة الترطيب
- [x] تتبع الكافيين اليومي (حد 400mg)
- [x] Undo بعد الإضافة (Toast)
- [x] حذف وتعديل مشروب من السجل (swipe)
- [x] أنيميشن المية بتتملي (Reanimated)
- [x] شاشة Goal reached تظهر مرة واحدة في اليوم
- [x] lint + typecheck ✔
- [ ] مراجعة على الموبايل

## ملاحظات

- Nutrition tab فيها Segmented (Water | Food) — القرار اتاخد: شاشة واحدة بقسمين.
- Water home: كوباية بتتملي (Reanimated)، Quick add من "My cups"، الكافيين (حد 400mg)، سجل النهارده بـ swipe-to-delete + Undo.
- شاشات تانية: `add-drink` (modal: نوع + كمية + وقت)، `drink-log` (فلتر + Today's mix)، `drink/[id]` (ترطيب، كافيين، سعرات، سكر، نصيحة + تعديل الكمية)، `my-cups`، `goal-reached` (مرة واحدة في اليوم، بيتفعّل من `(tabs)/_layout.tsx`).
- الأكواب والإعدادات الصغيرة في `src/store/prefs.ts` (محفوظة).
