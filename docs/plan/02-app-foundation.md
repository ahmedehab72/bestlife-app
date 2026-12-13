# 02 — App Foundation

**الحالة:** 💻 ⬜ (كود بس — ملوش تصميم)
**يعتمد على:** [01](01-design-system.md)

الهدف: الهيكل اللي كل الشاشات هتتبني عليه — الـ navigation، الداتا، والـ state.

## Navigation (expo-router)

- [ ] Root `_layout.tsx`: الخطوط، الـ theme، الـ SafeArea، الـ GestureHandler
- [ ] Route groups: `(auth)` و `(onboarding)` و `(tabs)`
- [ ] Redirect logic:
  - مش مسجّل دخول → `(auth)`
  - مسجّل بس ماخلصش الـ onboarding → `(onboarding)`
  - غير كده → `(tabs)`
- [ ] `(tabs)/_layout.tsx` بـ Tab bar مخصص (Today · Train · Nutrition · Progress · Profile)
- [ ] Modals: `add-drink`، `add-food`
- [ ] Full-screen: `workout/[id]`

## Data (Mock)

- [ ] Types في `src/types/`: `User`، `Goals`، `DailyLog`، `Workout`، `Exercise`، `Drink`، `DrinkType`، `Meal`، `FoodItem`
- [ ] Mock data في `src/data/`:
  - [ ] Exercises (كاتيجوريز: Yoga، Gym، Cardio، Stretch، Full Body + عضلات: Legs، Back، Chest)
  - [ ] Drink types (مية 100%، قهوة 80%، شاي 95%، عصير 85%، لبن 90%، فوّار …)
  - [ ] Food database (~50 أكلة: سعرات + بروتين + كارب + دهون لكل حصة)
  - [ ] تاريخ وهمي لآخر 30 يوم (عشان الـ Progress والـ Stats يبان فيهم داتا)
- [ ] حساب الأهداف تلقائي في `src/lib/goals.ts`:
  - [ ] المية: 35ml × الوزن + إضافة حسب النشاط
  - [ ] السعرات: BMR (Mifflin-St Jeor) × معامل النشاط ± حسب الهدف
  - [ ] الماكروز من السعرات
- [ ] تعديل تلقائي: كل ساعة تمرين → +500ml مية

## State

- [ ] اختيار مكتبة الـ state (اقتراح: Zustand) + الحفظ المحلي (AsyncStorage) عشان الداتا تفضل بعد قفل التطبيق
- [ ] Stores: `useUser`، `useGoals`، `useDailyLog` (add/remove drink، meal، workout)
- [ ] Selectors: إجمالي اليوم، النسبة من الهدف، الـ streak

## Checks

- [ ] الـ redirect شغال صح في الـ 3 حالات
- [ ] إضافة drink/meal/workout بتتحفظ وتفضل بعد reload
- [ ] lint + typecheck ✔
