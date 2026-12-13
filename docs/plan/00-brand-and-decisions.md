# 00 — Brand & Decisions

**الحالة:** ✅ خلص (اللوجو: الفكرة C — Sprouting B. لو عايز تغيّرها، عدّل `src/components/ui/logo.tsx`)

## القرارات اللي اتاخدت

| الموضوع | القرار |
|---|---|
| الاسم | **BestLife** |
| الفكرة | تطبيق شامل لليوم: تمارين ونشاط + مية + أكل |
| الداتا | **Mock data** بس (من غير backend) في الـ MVP |
| تسجيل الدخول بجوجل/فيسبوك | شكل بس (UI) في الـ MVP |
| الألوان | قاعدة **60-30-10** (من صورة mellow) |
| الهوية الأساسية | فاتحة (Butter Cream) — مش الـ dark/lime بتاع HealthSync ولا الأزرق بتاع Sipply |
| الـ Theme | **Light mode بس** — مفيش dark mode |

## الألوان

| الدور | الاسم | Hex | الاستخدام |
|---|---|---|---|
| 60% Main | Butter Cream | `#F4EEDC` | الخلفيات، المساحات الكبيرة |
| — | Cream Light | `#FBF7EC` | الكروت |
| — | Border | `#E4D9BF` | البوردرز والفواصل |
| 30% Second | Forest Green | `#1F3A2D` | النصوص، الـ tab bar، الـ hero cards الغامقة |
| — | Muted | `#5C6B60` | النصوص الثانوية |
| 10% Accent | Hot Pink | `#FF3EA5` | الـ CTA، الـ tab النشط، الـ highlights، الـ badges |
| Tracking | Water | `#5BA4C4` | كل حاجة خاصة بالمية |
| Tracking | Food | `#E3A43A` | كل حاجة خاصة بالأكل |
| Tracking | Sage | `#8DB39A` | النشاط والنوم |
| Tracking | Workout | `#FF3EA5` | التمارين (نفس الـ accent) |

**Light mode بس:** التطبيق كله فاتح، ومفيش dark mode. الـ Forest Green بيظهر بس كـ 30% (نصوص، tab bar، hero cards).

## الخطوط

- **العناوين:** Fraunces (serif، فيه italic للكلمات المميزة — زي "fizzy" في المرجع)
- **النصوص:** DM Sans (أو Inter كبديل)

## اللوجو

حرف **B** متداخل مع **ورقة شجر**. الأفكار موجودة في الفيجما:
ملف HealthSync ← صفحة **"BestLife — Brand"**.

- [x] اختيار فكرة: **C (Sprouting B)** — اتاخدت بالترشيح، قابلة للتغيير
- [x] كود اللوجو: `<Logo />` في `src/components/ui/logo.tsx` (SVG، بيتلوّن من الـ tokens)
- [ ] Export الأيقونات من الفيجما: `icon.png`، `splash-icon.png`، أيقونات Android (foreground / background / monochrome) — لسه بالـ Expo الافتراضي

## مصادر التصميم (Figma)

| الملف | الـ Key | بنستخدم منه |
|---|---|---|
| HealthSync | `X6WaiQn4g53eeAtsmvdOx6` | Auth، Onboarding، Home، Dashboard، Exercise، Workout player، Profile، Settings |
| Sipply – Water Tracker | `hBBsFhBG1QjUbGAEJ9QsRi` | كل حاجة خاصة بالمية، الـ Reminders، الـ Stats، الـ Streak، الـ Achievements |
| — | — | **Food:** ملوش تصميم — هيتصمم من الأول |
