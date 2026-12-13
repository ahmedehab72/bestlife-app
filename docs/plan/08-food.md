# 08 — Food (تتبع الأكل)

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** ⚠️ **ملوش تصميم** — هيتصمم من الأول بنفس pattern الـ Add drink بتاع Sipply + الماكروز من HealthSync Profile

جزء من tab **Nutrition** (قسم Food). اللون المميز: Food `#E3A43A`.

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Food home | السعرات المتبقية (هدف − أكل + محروق)، الماكروز (3 bars)، الوجبات: فطار / غدا / عشا / snacks | [ ] | [ ] |
| Add food (modal) | Search، Recent، Favorites، اختيار الوجبة | [ ] | [ ] |
| Food detail / portion | الحصة (جرامات / عدد)، السعرات والماكروز بتتحسب live، Add | [ ] | [ ] |
| Meal detail | الأكلات في الوجبة + الإجمالي + تعديل/حذف | [ ] | [ ] |
| Meal plans | وجبات مقترحة حسب الهدف (من HealthSync Home) | [ ] | [ ] |

## 🎨 ملاحظات التصميم

- [ ] 2 mockup لـ Food home نختار منهم ✋
- [ ] Nutrition tab: إزاي نبدّل بين Water و Food (segmented control فوق؟ ولا شاشة واحدة فيها الاتنين؟) ✋

## 💻 تفاصيل الكود

- [ ] Search في الـ food database (mock)
- [ ] Recent + Favorites
- [ ] حساب الماكروز حسب الحصة
- [ ] السعرات المحروقة من التمارين تزوّد المسموح
- [ ] حذف وتعديل أكلة
- [ ] lint + typecheck ✔
