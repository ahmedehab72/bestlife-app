# BestLife — خطة التنفيذ

تطبيق واحد يتابع يومك كله: **التمارين والنشاط، المية، الأكل**.
مبني على تصميمين من الفيجما (HealthSync + Sipply) + تتبع أكل جديد، بهوية BestLife الخاصة.

> القرارات الأساسية (الاسم، الألوان، المصادر) في [00-brand-and-decisions.md](00-brand-and-decisions.md).

---

## طريقة الشغل

1. نشتغل على ملف واحد في المرة، بالترتيب.
2. **التصميم بيتعمل بالكود مباشرة بـ Tailwind (Uniwind)** على الـ design system بتاعنا (`src/components/ui`). الفيجما مرجع بس.
3. كل شاشة: نبنيها → نراجعها على الموبايل/المحاكي → نعدّل → نعلّم ✅.
4. الكود بالمعمارية دي: `app/` للـ routes بس، `components/ui` للـ design system، وكل فيتشر ليها فولدر في `features/` (من 03 وطالع).
4. أول ما خطوة تخلص: نعلّم عليها `[x]` ونحدّث الحالة في الجدول تحت.
5. قبل ما نقفل أي ملف كود: `npx expo lint` و `npx tsc --noEmit` يعدّوا.

**رموز الحالة:** ⬜ لسه · 🟡 شغالين فيه · ✅ خلص · ⏸️ متأجل

---

## الحالة العامة

| # | الملف | المحتوى | 🎨 تصميم | 💻 كود |
|---|---|---|---|---|
| 00 | [Brand & Decisions](00-brand-and-decisions.md) | الاسم، اللوجو، الألوان، الخطوط | ✅ | — |
| 01 | [Design System](01-design-system.md) | الألوان والخطوط والـ components | ✅ | ✅ |
| 02 | [App Foundation](02-app-foundation.md) | الـ navigation، الـ mock data، الـ state | — | 🟡 |
| 03 | [Today](03-today.md) | الشاشة الرئيسية (ملخص اليوم) | — | 🟡 |
| 04 | [Auth](04-auth.md) | Splash، Login، Sign up، OTP، Forgot | — | 🟡 |
| 05 | [Onboarding](05-onboarding.md) | 7 خطوات (زي الفيجما) + Let's Get Started | — | 🟡 |
| 06 | [Train](06-train.md) | التمارين، الـ Workout player، الجدولة | — | 🟡 |
| 07 | [Water](07-water.md) | تتبع المية والمشروبات | — | 🟡 |
| 08 | [Food](08-food.md) | تتبع الأكل والسعرات والماكروز | — | 🟡 |
| 09 | [Progress](09-progress.md) | Dashboard، Stats، Streak، Achievements | — | 🟡 |
| 10 | [Profile & Settings](10-profile-settings.md) | البروفايل، الإعدادات، التذكيرات، الإشعارات | — | 🟡 |
| 11 | [States & Polish](11-states-polish.md) | Empty/loading states، Animations، Prototype | — | 🟡 |
| 12 | [Later](12-later.md) | فيتشرز متأجلة بعد الـ MVP | ⏸️ | ⏸️ |

---

## الهيكل النهائي للتطبيق (Navigation)

```
src/app/
  _layout.tsx
  (auth)/          splash, welcome, login, sign-up, verify, forgot-password
  (onboarding)/    [step], plan-ready
  (tabs)/
    _layout.tsx    ← Tab bar: Today · Train · Nutrition · Progress · Profile
    index.tsx      ← Today
    train/
    nutrition/     ← Water + Food
    progress/
    profile/
  workout/[id]     ← Workout player (full screen)
  add-drink        ← Modal
  add-food         ← Modal
  settings, reminders, notifications, schedule
```

## الـ Data Model (مختصر)

```
User        → الاسم، العمر، الوزن، الطول، الهدف، المستوى، الصحيان/النوم
Goals       → مية/يوم، سعرات/يوم، ماكروز، خطوات، دقايق تمرين
DailyLog    → (لكل يوم)
  ├─ workouts[]   تمرين، مدة، سعرات محروقة
  ├─ activity     خطوات، نوم، نبض
  ├─ drinks[]     نوع، كمية، نسبة ترطيب، كافيين، وقت
  └─ meals[]      نوع الوجبة، أكلات، سعرات، ماكروز، وقت
```


## ملاحظة: مواءمة مع تصميم HealthSync (Figma)

بعد المراجعة اتعدّل التخطيط والصور واللوجيك ليطابق ملف HealthSync مع الإبقاء على ألوان BestLife الفاتحة:

- **التابات (4):** Home · Meal Plans · Exercise · Profile. الـ Today القديمة بقت `/today`، والـ Dashboard `/dashboard`، وMy Progress `/progress`، والمية `/water` (من الـ drawer).
- **Drawer** في `components/app-drawer.tsx` يُفتح من Home.
- **Home:** بانر، Select Your Goal، Category بصور دايرية، كروت تمارين ووجبات بصور.
- **Exercise:** قائمة بفلاتر (Cardio/Legs/Back/Chest…) وChecklist، و"Next" يودّي لـ Schedule بالتمارين المختارة.
- **Schedule:** تاريخ فعلي + وقت + Set Reminder (إشعار لمرة واحدة بالتاريخ).
- **Player:** صورة علوية، حلقة تايمر، Stop / Next Training، وUp Next.
- **Onboarding:** 7 خطوات، وصفحة Start بصورة. صور الفيجما في `assets/images/healthsync/`.

لسه محتاج مراجعة على جهاز: ماجرّبتش حاجة على محاكي/موبايل.
