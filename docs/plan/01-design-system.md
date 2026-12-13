# 01 — Design System

**الحالة:** ✅ خلص (التصميم + الكود)
**يعتمد على:** [00](00-brand-and-decisions.md)

> **قرار:** التصميم بيتعمل مباشرة بالكود بـ **Tailwind (Uniwind)**، مش في الفيجما. الفيجما مرجع بس.
> للمراجعة: شغّل `npx expo start` وافتح شاشة **`/dev/components`** (بتفتح تلقائياً دلوقتي).

## معمارية الكود

```
src/
  app/                  ← routes بس (expo-router)
    dev/components.tsx  ← معرض الـ components (للمراجعة، dev only)
  components/
    ui/                 ← الـ design system (component لكل ملف) + index.ts barrel
  lib/                  ← cn، haptics، use-color، use-app-fonts
  providers/            ← AppProviders (Gesture، SafeArea، Toast، theme)
  global.css            ← الـ tokens (ألوان، خطوط، radius) — المصدر الوحيد
```

**قواعد الشغل:**
- الألوان والخطوط معرّفة **مرة واحدة** في `global.css` (`@theme`). مفيش hex في الـ components.
- الـ variants بـ `tailwind-variants` (`tv`)، ودمج الـ classes بـ `cn()`.
- الـ SVG والأيقونات بتاخد اللون من `useColor("pink")` (بيقرا نفس الـ tokens).
- الاستيراد دايماً من `@/components/ui`.

## 🎨 Foundations

- [x] Color tokens (Light بس): background `#F4EEDC`، surface `#FBF7EC`، line `#E4D9BF`، forest `#1F3A2D`، muted، pink `#FF3EA5`، + water/food/sage (+ soft) + danger
- [x] Typography: display / h1 / h2 / h3 / body / bodySm / label / caption / number (Fraunces + DM Sans)
- [x] Radius: `rounded-card` (24) و `rounded-control` (16)
- [x] Icon set: **lucide-react-native** عن طريق `<Icon icon={Droplet} color="water" />`
- [x] Spacing: بنستخدم scale بتاع Tailwind الافتراضي (4px)

## 🎨 Components (`src/components/ui/`)

- [x] Text (variants + tones)
- [x] Button — primary / dark / secondary / soft / ghost · lg / md / sm · loading / disabled
- [x] Input (label، icon، error، focus state)
- [x] OTPInput
- [x] NumPad
- [x] Chip
- [x] Checkbox / Radio / Toggle
- [x] SelectionCard
- [x] Card — surface / dark / pink / water / food / sage
- [x] ProgressRing (حلقة أو حلقات متداخلة + أنيميشن)
- [x] ProgressBar
- [x] StatTile
- [x] ListRow
- [x] QuickAddTile
- [x] Header
- [x] SegmentedControl
- [x] BottomSheet
- [x] WheelPicker
- [x] EmptyState
- [x] Toast (`useToast()` + `ToastProvider`)
- [x] Screen (safe area + scroll + footer)
- [x] Logo (حرف B + ورقة)

## 💻 Setup

- [x] تنظيف الـ Expo template
- [x] الألوان والخطوط في `src/global.css`
- [x] تحميل الخطوط (`useAppFonts`) + إخفاء الـ splash لحد ما تجهز
- [x] `Uniwind.setTheme("light")` + `userInterfaceStyle: "light"` في `app.json`
- [x] `app.json`: الاسم BestLife، والـ splash والـ adaptive icon على الكريمي
- [x] شاشة المعرض `/dev/components`
- [x] `npx tsc --noEmit` ✔
- [x] `npx expo lint` ✔
- [x] `expo export --platform android` ✔ (الـ bundle بيبني)

## ملاحظات للي بعده

- [ ] مراجعة بصرية على الموبايل (Expo Go) — لو فيه حاجة محتاجة تعديل في الشكل نعدّلها هنا.
- `src/uniwind-types.d.ts` بيتولّد تلقائي من Metro (أو `npx uniwind generate-artifacts --css ./src/global.css --dts ./src/uniwind-types.d.ts`).
