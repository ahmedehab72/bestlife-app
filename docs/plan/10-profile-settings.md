# 10 — Profile & Settings

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** [01](01-design-system.md)، [02](02-app-foundation.md)
**المرجع:** HealthSync (Profile، Setting، Home 2 drawer) + Sipply (profile، edit-profile، settings، reminders، notifications)

## الشاشات

| الشاشة | المحتوى | 🎨 | 💻 |
|---|---|---|---|
| Profile | صورة، الاسم، الوزن/الطول/العمر، الأهداف، الـ streak، روابط | [ ] | [ ] |
| Edit profile | تعديل البيانات + إعادة حساب الأهداف | [ ] | [ ] |
| Goals | تعديل أهداف المية والسعرات والماكروز والخطوات | [ ] | [ ] |
| Settings | Units (kg/lb، ml/oz)، اللغة، تغيير الباسورد، Log out | [ ] | [ ] |
| Reminders | تذكيرات للمية والتمرين والوجبات — وقت + أيام + تفعيل | [ ] | [ ] |
| Notifications | ليستة الإشعارات (Today / Earlier) | [ ] | [ ] |
| Help & support | FAQ | [ ] | [ ] |

## 💻 تفاصيل الكود

- [ ] Local notifications بـ `expo-notifications` للتذكيرات
- [ ] تذكيرات المية بس في مواعيد الصحيان
- [ ] Units بتتطبق على التطبيق كله
- [ ] Log out بيمسح الـ session ويرجع للـ Auth
- [ ] lint + typecheck ✔
