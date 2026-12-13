# 11 — States & Polish

**الحالة:** 🎨 ⬜ · 💻 ⬜
**يعتمد على:** كل اللي قبله

## 🎨 تصميم

- [ ] Empty states: يوم جديد مفيهوش داتا، سجل فاضي، search مفيهوش نتايج
- [ ] Loading / skeletons
- [ ] Error states
- [ ] Prototype في الفيجما يربط الـ flow كامل (Splash → Onboarding → Today → كل الأقسام)

## 💻 كود

- [ ] Empty / loading / error في كل شاشة
- [ ] Haptics على الأزرار المهمة (Quick add، إكمال هدف)
- [ ] Micro-animations (Reanimated): الحلقات، الكروت، الانتقالات
- [ ] Accessibility: labels، أحجام لمس ≥ 44، contrast
- [ ] تثبيت الـ app على light (`userInterfaceStyle: "light"` في `app.json`) عشان ميتأثرش بـ dark mode الموبايل
- [ ] الأداء: lists كبيرة بـ FlashList / FlatList
- [ ] تجربة على Android + iOS
- [ ] `npx expo-doctor` ✔
- [ ] lint + typecheck ✔
