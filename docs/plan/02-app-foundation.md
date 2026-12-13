# 02 — App Foundation

**الحالة:** 💻 🟡 (الكود كله اتكتب و lint/tsc عدّوا — فاضل التجربة على الموبايل) (كود بس — ملوش تصميم)
**يعتمد على:** [01](01-design-system.md)

الهدف: الهيكل اللي كل الشاشات هتتبني عليه — الـ navigation، الداتا، والـ state.

## Navigation (expo-router)

- [x] Root `_layout.tsx`: الخطوط، الـ theme، الـ SafeArea، الـ GestureHandler
- [x] Route groups: `(auth)` و `(onboarding)` و `(tabs)`
- [x] Redirect logic:
  - مش مسجّل دخول → `(auth)`
  - مسجّل بس ماخلصش الـ onboarding → `(onboarding)`
  - غير كده → `(tabs)`
- [x] `(tabs)/_layout.tsx` بـ Tab bar مخصص (Today · Train · Nutrition · Progress · Profile)
- [x] Modals: `add-drink`، `add-food`
- [x] Full-screen: `workout/[id]`

## Data (Mock)

- [x] Types في `src/types/`: `User`، `Goals`، `DailyLog`، `Workout`، `Exercise`، `Drink`، `DrinkType`، `Meal`، `FoodItem`
- [x] Mock data في `src/data/`:
  - [x] Exercises (كاتيجوريز: Yoga، Gym، Cardio، Stretch، Full Body + عضلات: Legs، Back، Chest)
  - [x] Drink types (مية 100%، قهوة 80%، شاي 95%، عصير 85%، لبن 90%، فوّار …)
  - [x] Food database (~50 أكلة: سعرات + بروتين + كارب + دهون لكل حصة)
  - [x] تاريخ وهمي لآخر 30 يوم (عشان الـ Progress والـ Stats يبان فيهم داتا)
- [x] حساب الأهداف تلقائي في `src/lib/goals.ts`:
  - [x] المية: 35ml × الوزن + إضافة حسب النشاط
  - [x] السعرات: BMR (Mifflin-St Jeor) × معامل النشاط ± حسب الهدف
  - [x] الماكروز من السعرات
- [x] تعديل تلقائي: كل ساعة تمرين → +500ml مية

## State

- [x] اختيار مكتبة الـ state (اقتراح: Zustand) + الحفظ المحلي (AsyncStorage) عشان الداتا تفضل بعد قفل التطبيق
- [x] Stores: `useUser`، `useGoals`، `useDailyLog` (add/remove drink، meal، workout)
- [x] Selectors: إجمالي اليوم، النسبة من الهدف، الـ streak

## Checks

- [ ] الـ redirect شغال صح في الـ 3 حالات (تجربة على الموبايل)
- [ ] إضافة drink/meal/workout بتتحفظ وتفضل بعد reload (تجربة على الموبايل)
- [x] lint + typecheck ✔

## ملاحظات التنفيذ

- الـ redirect بـ `Stack.Protected` في `src/app/_layout.tsx` (حسب `useSession`)، والتطبيق مستني الخطوط + تحميل الـ stores قبل ما يخفي الـ splash.
- الـ State: Zustand + AsyncStorage في `src/store/` (`session`، `user`، `goals`، `daily-log`، `selectors`).
- الـ Streak: اليوم بيتحسب لو الترطيب ≥ 80% من هدف المية (`STREAK_THRESHOLD` في `selectors.ts`).
- الشاشات حاليًا **placeholders** فيها أزرار dev (Continue / Finish / Sign out) عشان نجرّب الـ 3 حالات. بتتبدّل في الخطوات 03–10.
- شاشة الـ onboarding اسمها `(onboarding)/start` مؤقتًا (بتتغير لـ `[step]` في 05).
- الـ component gallery لسه على `/dev/components`.
