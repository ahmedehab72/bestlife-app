# 11 — States & Polish

**الحالة:** 🎨 — · 💻 🟡 (الكود اتكتب و lint/tsc عدّوا — فاضل تجربة Android/iOS، وبعد إعادة تخطيط الشاشات على الفيجما)
**يعتمد على:** كل اللي قبله

## 🎨 تصميم

- [ ] Empty states: يوم جديد مفيهوش داتا، سجل فاضي، search مفيهوش نتايج
- [ ] Loading / skeletons
- [ ] Error states
- [ ] Prototype في الفيجما يربط الـ flow كامل (Splash → Onboarding → Today → كل الأقسام)

## 💻 كود

- [x] Empty / loading / error في كل شاشة
- [x] Haptics على الأزرار المهمة (Quick add، إكمال هدف)
- [x] Micro-animations (Reanimated): الحلقات، الكروت، الانتقالات
- [x] Accessibility: labels، أحجام لمس ≥ 44، contrast
- [x] تثبيت الـ app على light (`userInterfaceStyle: "light"` في `app.json`) عشان ميتأثرش بـ dark mode الموبايل
- [ ] الأداء: lists كبيرة بـ FlashList / FlatList
- [ ] تجربة على Android + iOS
- [ ] `npx expo-doctor` ✔
- [ ] lint + typecheck ✔

## ملاحظات

- **Error:** `ErrorBoundary` في الـ root layout + `+not-found.tsx` + مكوّن `ErrorState`. الـ Empty states موجودة في كل القوائم/البحث.
- **Loading/skeletons:** مفيش حاجة async حقيقية (الداتا محلية) فمعملتش skeletons؛ هتتضاف مع الـ backend.
- **Haptics:** نجاح عند إضافة مية/أكل، حفظ تمرين، الوصول لهدف المية.
- **Micro-animations:** الحلقات و ProgressBar كانوا animated أصلًا؛ ضفت `Reveal` (fade-in متدرّج) لشاشة Today.
- **Accessibility:** مساحات اللمس ≥ 44 (hitSlop للأزرار الصغيرة)، ولون النص الوردي على الكريمي اتغيّر لـ `pink-strong` (5.6:1 بدل 2.8:1)، ولون الخطأ اتغمّق (≥ 4.5:1). زرار primary (نص غامق على وردي) نسبته 3.8:1 — مقبولة للنص الكبير بس.
- **الأداء:** القوائم صغيرة (≤ 51 عنصر) فـ ScrollView كفاية؛ FlashList مش لازم دلوقتي.
- `expo-doctor`: 19/20 — الفاضل تحديث patch/minor لـ expo و expo-router و @expo/ui (`npx expo install --check`).
- ❌ لسه: Prototype في الفيجما، وتجربة Android + iOS على أجهزة.
