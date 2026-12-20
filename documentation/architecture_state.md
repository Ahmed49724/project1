# تقرير تحليل مشروع project1
**تاريخ التحليل:** 2026-05-17  
**المحلل:** Claude Code Agent (claude-sonnet-4-6)  
**المستودع:** https://github.com/Ahmed49724/project1  
**الموقع المباشر:** https://project1-rho-murex.vercel.app  

---

## 1. نظرة عامة

### Stack المستخدم

| الطبقة | التقنية | الإصدار |
|--------|---------|---------|
| Frontend | Next.js (App Router) | 16.2.4 |
| UI Library | React | 19.2.4 |
| Language (Frontend) | TypeScript + JavaScript | — |
| State Management | React Context + Zustand | — |
| Backend | NestJS | 11.0.1 |
| Language (Backend) | TypeScript | — |
| Database | Supabase (PostgreSQL) | — |
| Auth | Supabase + JWT (Passport) | — |
| Animations | Lottie-web | — |
| Icons | Lucide React + Font Awesome | — |
| Build Tool (Legacy) | Vite | 5.0.0 |
| Deployment | Vercel | — |

### حجم المشروع

| المقياس | القيمة |
|---------|---------|
| إجمالي الملفات | ~287 ملف |
| ملفات الكود المصدري (TS/TSX/JS) | ~65 ملف |
| أكبر ملف | `src/scripts/main.js` — 657 KB (كود قديم) |
| أكبر ملف بيانات | `frontend/src/data/lottieData.ts` — 205 KB |
| أكبر ملف CSS | `src/styles/main.css` — 311 KB (كود قديم) |
| حجم قاعدة البيانات الكاملة (db.ts) | 64 KB — 28 حرف عربي بمحتوى كامل |
| عدد الـ Commits | 44 commit |

### الغرض من المشروع

منصة تعليمية تفاعلية (EdTech) لتعليم اللغة العربية للأطفال، مصممة لعائلات التعليم المنزلي. تدعم ثلاث فئات مستخدمين: ولي الأمر، الطالب، والمعلم. واجهة ثنائية اللغة (عربي/إنجليزي) مع دعم كامل لـ RTL.

### الحالة العامة: ⚠️ يحتاج تحسين

المشروع يمتلك محتوى تعليمياً قوياً ومنهجاً جيداً، لكنه يعاني من:
- **ازدواجية معمارية**: قاعدة كود قديمة (Vanilla JS) وأخرى حديثة (Next.js) في نفس المستودع
- **ملفات بيانات ضخمة** مضمنة مباشرة في الكود بدل قاعدة بيانات
- **مكونات ضخمة** تحتاج تقسيم
- البنية الأساسية سليمة وقابلة للبناء عليها

---

## 2. جودة الكود

### ✅ نقاط القوة

- **TypeScript مستخدم في كل مكان**: كل ملفات Frontend و Backend مكتوبة بـ TypeScript
- **Interfaces محددة بوضوح**: `LetterEntry`, `SectionDef`, `StageQuizItem` وغيرها محددة في `frontend/src/types/`
- **فصل البيانات عن المنطق**: ملفات `data/` مستقلة عن المكونات
- **Context محدد جيداً**: `AppContext.tsx` يدير الحالة العامة بوضوح
- **نمط API Client مرتب**: `frontend/src/lib/api/client.ts` ينفذ HTTP client عام مع معالجة للأخطاء وـ TypeScript generics
- **Zustand للـ Auth**: خيار صحيح، مع persistence مدروسة (لا تحفظ transient states)
- **تسمية منطقية للملفات والمجلدات**: `LetterSections/`, `StageSections/`, `VerbLab/`
- **Offline Mode**: تراجع سلس عند غياب Supabase (placeholder mode)

### ⚠️ مشاكل متوسطة

- **Inline Styles منتشرة في كل مكان**: معظم المكونات تستخدم `style={{...}}` بدل CSS classes، مما يجعل إعادة الاستخدام صعبة
  - مثال: `frontend/src/app/parent/page.tsx` — أكثر من 40 تعريف style مضمن
  - مثال: `frontend/src/app/dashboard/page.tsx` — كل عنصر له style object خاص به

- **Magic Numbers منتشرة**: قيم مثل `76px`, `0.78rem`, `4px`, `80%`, `50%` مبعثرة بدون ثوابت مسماة
  - مثال: `frontend/src/components/Games/ColorMixerGame.tsx`

- **`verbLabLegacyHtml.ts` — HTML خام في TypeScript**: ملف `frontend/src/data/verbLabLegacyHtml.ts` (27 KB) يحتوي على HTML كامل كـ string. هذا anti-pattern خطير ويجعل الصيانة شبه مستحيلة.

- **ازدواجية ملفات Lottie**: نفس ملفات الانيميشن موجودة في مكانين:
  - `public/lottie/` (35+ ملف)
  - `frontend/public/lottie/` (نفس الملفات تقريباً)

- **`readingData.ts` محتوى قليل جداً**: فقط 3 دروس نموذجية لمرحلة القراءة — غير كافٍ للتطبيق الفعلي

- **لا يوجد تغطية اختبارات فعلية**: فقط ملفات Jest template افتراضية من NestJS generator
  - `backend/src/app.controller.spec.ts` — اختبار أساسي جداً

- **`frontend/src/proxy.ts`** — ملف صغير (360 bytes) غير واضح الغرض

### ❌ مشاكل حرجة

- **ازدواجية معمارية**: المستودع يحتوي على **قاعدتي كود**:
  1. **Legacy (جذر المستودع)**: Vite + Vanilla JS — `src/scripts/main.js` (657 KB!)، `src/styles/main.css` (311 KB). هذا كود قديم لا يزال موجوداً
  2. **Modern (frontend/)**: Next.js + TypeScript — هذا هو الكود الجديد
  
  وجود الكودين معاً يسبب ارتباكاً شديداً ويضخم حجم المستودع

- **مكونات "God"**: 
  - `frontend/src/app/journey/arabic/letter/[id]/page.tsx` — **19 KB** — يدير كل منطق صفحة الحرف في مكون واحد (15+ قسم تعليمي)
  - `frontend/src/app/parent/page.tsx` — **20 KB** — يدمج UI + بيانات + auth + API calls في مكون واحد
  - هذه المكونات يجب تقسيمها

- **`lottieData.ts` — 205 KB ملف TypeScript**: بيانات JSON للانيميشن مضمنة مباشرة في JS bundle. هذا يضيف 200 KB+ للـ bundle بدون أي سبب

---

## 3. الأمان (Security)

### ثغرات حرجة 🔴

- **لا يوجد Rate Limiting على endpoints المصادقة**:
  - `POST /api/auth/login` و `POST /api/auth/student-login` مكشوفان بالكامل
  - يمكن لأي شخص إجراء آلاف محاولات تسجيل الدخول
  - `backend/src/auth/auth.controller.ts` — لا throttling
  - **الحل**: استخدام `@nestjs/throttler`

### مخاوف متوسطة 🟡

- **CORS محدود بـ localhost فقط**:
  - `backend/src/main.ts` — `origin: process.env.FRONTEND_URL || 'http://localhost:3000'`
  - في production، إذا لم يُعيَّن `FRONTEND_URL`، سيرفض كل طلبات الـ frontend الحقيقية
  - يحتاج إعداد صحيح في production

- **`NEXT_PUBLIC_SUPABASE_ANON_KEY` مرئي للعميل**: 
  - هذا مقصود في Supabase (anon key للعميل) لكن يجب التأكد أن RLS مفعّل — وهو كذلك ✅
  - `frontend/src/lib/supabase/client.ts`

- **توليد Access Codes في Frontend**: 
  - `frontend/src/app/parent/page.tsx` — الـ code يُولَّد في الـ browser (`Math.random`)
  - يجب أن يكون في الـ backend أو Supabase function

- **Student Login عبر Backend مباشرة بدون HTTPS check**:
  - `frontend/src/context/AppContext.tsx` — الـ `loginStudent` يستدعي backend مباشرة

### ملاحظات 🟢

- ✅ **لا مفاتيح API مكشوفة في الكود** — جميعها عبر environment variables
- ✅ **RLS (Row Level Security) مفعّل في Supabase** — `supabase/migrations/` يُظهر policies محددة
- ✅ **SHA-256 hashing لـ Access Codes** — مُنفَّذ في database migration
- ✅ **JWT validation** في backend عبر `jwt.strategy.ts`
- ✅ **Whitelist validation** في `main.ts` (`whitelist: true`)
- ✅ **Roles Guard** موجود: `backend/src/auth/roles.guard.ts`
- ✅ **Input validation DTOs**: `login-adult.dto.ts`, `login-student.dto.ts`

---

## 4. الأداء (Performance)

### مشاكل خطيرة

| المشكلة | الملف | التأثير |
|---------|-------|---------|
| `lottieData.ts` = 205 KB مضمن في bundle | `frontend/src/data/lottieData.ts` | +200 KB في JS bundle |
| `main.css` = 166 KB في app directory | `frontend/src/app/main.css` | CSS ثقيل جداً |
| `verb-lab.css` = 107 KB | `frontend/src/app/verb-lab.css` | CSS ثقيل |
| `verbLabLegacyHtml.ts` = 27 KB HTML string | `frontend/src/data/verbLabLegacyHtml.ts` | زيادة bundle |
| Legacy JS = 657 KB في root | `src/scripts/main.js` | لا يُستخدم في Next.js لكن موجود |

### مشاكل أخرى

- **لا Lazy Loading واضح** للمكونات الثقيلة — `ColorMixerGame`, `LetterDetective`, `MemoryGame` تُحمَّل كلها دفعة واحدة
- **ملفات Lottie JSON مكررة** في مكانين (public/ و frontend/public/)
- **Phaser.js محمّل بشكل synchronous** في layout.tsx عبر `<Script>` بدون strategy="lazyOnload"
- **Font Awesome 6.4.0 محمّل من CDN** في كل صفحة — يجب استخدام npm package لـ tree-shaking
- **لا Image optimization** — `logo-optimized.png` محفوظ في 3 أماكن مختلفة

### نقاط إيجابية للأداء

- ✅ Vercel deployment — CDN تلقائي
- ✅ Next.js App Router — server components where possible
- ✅ Lottie animations بدل videos — أخف من الـ video files

---

## 5. الثغرات الوظيفية (Functionality Gaps)

### مكتمل ✅

- تسجيل الدخول: Google OAuth، Email/Password، كود الطالب
- Auth flow كامل: Supabase → NestJS JWT → Zustand store
- لوحة الطالب (Dashboard) مع اختيار المادة
- رحلة الأحرف العربية — 28 حرف بمحتوى كامل
- **الألعاب التعليمية**:
  - Letter Detective (visual + sound + spy)
  - XO Word Game (مقاطع، كلمات، كلمات مركبة)
  - Missing Word Game
  - Spin Wheel Game
  - Color Mixer Game
  - Memory Game
  - Speed Read Game
- مراحل التشكيل: السكون، الشدة، التنوين، المدود — كلها مكتملة
- مختبر الأفعال (Verb Lab): 20 فعل × 3 أزمنة × 5 ضمائر = 300 تصريف
- الانيميشن للأفعال (Lottie) — 30+ ملف
- لوحة ولي الأمر مع إدارة الطلاب
- قاعدة بيانات Supabase مع RLS كاملة

### ناقص جزئياً ⚠️

| الميزة | الحالة | التفاصيل |
|--------|--------|---------|
| دروس القراءة | ناقص | فقط 3 دروس في `readingData.ts` — نموذجية فقط |
| لعبة "Tricky Cups" | placeholder فقط | موجودة في navigation لكن غير مُنفَّذة |
| مرحلة Phase 3 (محادثة وتراكيب) | مقفلة | `page.tsx` يظهرها locked |
| حفظ التقدم | localStorage فقط | النجوم والتقدم لا تُحفَظ في DB |
| صفحة المعلم | routing موجود | `AdultLoginForm` يوجّه للـ `/teacher` لكن الصفحة غير موجودة |
| Grammar Rules | مكوّن موجود | `GrammarRules.tsx` لكن المحتوى غير موثق |
| Word Builder | مكوّن موجود | `WordBuilder.tsx` و `wordBuilderData.ts` — محتوى محدود |

### مفقود تماماً ❌

- **وحدة القرآن الكريم**: مربع "Coming Soon" في Dashboard
- **وحدة الدراسات الإسلامية**: مربع "Coming Soon" في Dashboard
- **Backend API في production**: CORS فقط على localhost
- **اختبارات فعلية**: لا unit tests، لا integration tests، لا e2e tests حقيقية
- **Error boundaries** في React
- **صفحة 404 مخصصة**
- **نظام إشعارات** للوالدين عن تقدم الطالب
- **استئناف التقدم** من الجلسة السابقة (فقط localStorage)
- **Admin dashboard** (الـ schema يدعمه لكن لا UI)

---

## 6. محتوى المنهج

### المواد الموجودة

| المادة | الحالة | الملاحظة |
|--------|--------|---------|
| اللغة العربية | ✅ مكتملة (Phase 1 + 2) | الأكثر اكتمالاً |
| القرآن الكريم | ❌ Coming Soon | UI فارغ |
| الدراسات الإسلامية | ❌ Coming Soon | UI فارغ |

### المراحل والأنشطة

**Phase 1 — الأحرف العربية (28 حرف)**
- لكل حرف: 4 أشكال (بداية/وسط/نهاية/منفردة)
- كلمات تعليمية (5 كلمات مع صور)
- لعبة المحقق (visual + sound + spy)
- ألعاب المقاطع والكلمات (XO)
- الكلمة الناقصة
- مزج الألوان
- عجلة الدوران
- الذاكرة + السرعة في القراءة
- قصة الحرف + Lottie
- حركات حسية (motor skills)

**الدياكريتيكس (4 مراحل)**
- السكون: أمثلة + كلمات تدريبية + اختبار + أدوات تعليمية
- الشدة: نفس البنية
- التنوين: نفس البنية
- المدود: نفس البنية

**Phase 2 — مختبر الأفعال**
- 20 فعل أساسي
- 3 أزمنة (ماضي/مضارع/أمر)
- 5 ضمائر (أنا/أنت/هو/هي/نحن)
- انيميشن Lottie لكل فعل
- VerbQuiz + VerbStory + VerbConjugation

**مرحلة القراءة** (محدودة)
- مقاطع بالفتحة (3 أمثلة)
- كلمات 3 أحرف (4 كلمات)
- جمل بسيطة (4 جمل)

### طريقة تخزين المحتوى

**الوضع الحالي: كل شيء Hardcoded في TypeScript**

```
frontend/src/data/
├── db.ts              (64 KB) — بيانات الحروف الـ 28
├── stageData.ts       (13 KB) — بيانات السكون/الشدة/التنوين/المدود
├── verbLabData.ts     (11 KB) — بيانات الأفعال
├── lottieData.ts     (205 KB) — بيانات الانيميشن
├── readingData.ts     (1.5 KB) — دروس القراءة (محدودة)
├── maddData.ts        (6 KB)
├── shaddaData.ts      (2.5 KB)
├── sukoonData.ts      (5.8 KB)
├── tanweenData.ts     (3.2 KB)
└── wordBuilderData.ts (837 B)
```

**المزايا**: لا يحتاج network requests، يعمل offline، سريع  
**العيوب**: إضافة محتوى تتطلب code deployment، لا يمكن للمحررين إضافة محتوى بدون code access، bundle ضخم

### سهولة إضافة محتوى جديد

- **إضافة حرف جديد**: سهلة نسبياً — نسخ entry في `db.ts` وتعديل القيم. البنية واضحة ومنظمة
- **إضافة فعل جديد**: سهلة — إضافة entry في `verbLabData.ts`
- **إضافة درس قراءة**: سهلة — إضافة entry في `readingData.ts`  
- **إضافة مادة جديدة**: صعبة — تتطلب صفحات جديدة وبنية كاملة
- **تعديل المحتوى من قِبَل غير المبرمجين**: مستحيل — يحتاج نظام CMS أو JSON files

---

## 7. الواجهة والتجربة (UI/UX)

### RTL

- ✅ `<html dir="rtl" lang="ar">` في `layout.tsx`
- ✅ استخدام CSS variables للـ fonts (Noto Naskh, Tajawal)
- ✅ معظم المحتوى يظهر بالعربية بشكل صحيح
- ⚠️ بعض الأماكن تخلط الـ inline styles مع RTL بطرق قد تسبب مشاكل

### التجاوبية (Mobile)

- ✅ CSS Grid و Flexbox مستخدمان
- ✅ `max-width` constraints موجودة
- ⚠️ الصفحات الكبيرة (parent/page.tsx, letter/[id]/page.tsx) تحتاج اختبار mobile أكثر
- ✅ ملفات screenshots في docs/ تُظهر مظهر mobile

### Accessibility

- ⚠️ **غير متسق**: بعض المكونات تحتوي ARIA labels (`AppNav.tsx` جيد)، والكثير لا
- ✅ `AppNav.tsx` يستخدم `aria-label`, `role`, `aria-expanded`
- ❌ ألعاب تفاعلية كثيرة بدون `aria-label` كافٍ
- ❌ Color feedback (green/red) بدون text feedback مكمّل — مشكلة للعمى الألوان

### نظام التصميم

- ✅ CSS Custom Properties (variables) مُستخدمة للألوان والفونت
- ⚠️ لا توجد design tokens محددة في ملف واحد
- ⚠️ الـ inline styles تكسر الـ design system
- ✅ الانيميشن (hover effects, transitions) موجودة ومعقولة
- ✅ Lottie animations تضيف حيوية للتجربة

### تجربة التعلم

- ✅ تقدم متدرج واضح (Stage 1 → 2 → 3)
- ✅ ألعاب متنوعة لكل حرف (15 قسم)
- ✅ Text-to-Speech للعربية عبر Web Speech API
- ✅ نجوم كمكافأة للتقدم
- ✅ انيميشن لكل فعل عربي

---

## 8. التبعيات (Dependencies)

### Frontend Dependencies

| Package | Version | Status | Notes |
|---------|---------|--------|-------|
| next | 16.2.4 | ✅ حديث | Latest stable |
| react | 19.2.4 | ✅ حديث | Latest |
| react-dom | 19.2.4 | ✅ حديث | Latest |
| @supabase/supabase-js | latest | ✅ | Client SDK |
| @supabase/ssr | latest | ✅ | SSR support |
| zustand | latest | ✅ | خفيف وكفء |
| lucide-react | latest | ✅ | Icons |
| lottie-web | latest | ✅ | Animations |
| typescript | 5.x | ✅ | Dev dependency |

### Backend Dependencies

| Package | Version | Status | Notes |
|---------|---------|--------|-------|
| @nestjs/core | 11.0.1 | ✅ حديث | Latest NestJS |
| @nestjs/jwt | — | ✅ | JWT auth |
| @nestjs/passport | — | ✅ | Auth strategies |
| passport-jwt | — | ✅ | JWT strategy |
| @supabase/supabase-js | — | ✅ | DB access |
| @nestjs/swagger | — | ✅ | API docs |
| class-validator | — | ✅ | DTO validation |
| class-transformer | — | ✅ | Type conversion |

### Root Dependencies (Legacy)

| Package | Version | Status | Notes |
|---------|---------|--------|-------|
| vite | ^5.0.0 | ⚠️ قديم | فقط للـ legacy build |

### ملاحظات عامة

- ✅ لا توجد packages معروفة بثغرات أمنية حرجة
- ✅ Stack حديث جداً (Next.js 16, React 19, NestJS 11)
- ⚠️ `package-lock.json` في frontend = 216 KB — كثير من dependencies transitive
- ⚠️ لا `@nestjs/throttler` — مهم للأمان

---

## 9. ملخص الأولويات

### أعلى الأولويات (يجب إصلاحها فوراً)

1. **إضافة Rate Limiting للـ backend auth endpoints** — `backend/src/main.ts` / `auth.controller.ts`
   - استخدام `@nestjs/throttler`: `npm install @nestjs/throttler`
   - يحمي من brute force attacks على كودات الطلاب

2. **تعيين `FRONTEND_URL` في production** — `backend/src/main.ts`
   - بدونه CORS مكسور في production وكل طلبات الـ frontend ستُرفض

3. **نقل توليد Access Codes للـ backend** — `frontend/src/app/parent/page.tsx`
   - `Math.random()` في browser ليس cryptographically secure للـ access codes

4. **إزالة أو نقل الكود القديم (Legacy)** — `src/scripts/`, `src/styles/`
   - `main.js` (657 KB) موجود في المستودع ويربك أي مطور جديد

### أولويات متوسطة (يُنصح بإصلاحها قبل scaling)

1. **تقسيم المكونات الضخمة**:
   - `frontend/src/app/journey/arabic/letter/[id]/page.tsx` (19 KB) → تقسيمه لـ hooks + sub-components
   - `frontend/src/app/parent/page.tsx` (20 KB) → استخراج `AddStudentForm`, `StudentCard`

2. **نقل `lottieData.ts` (205 KB) خارج bundle**:
   - حفظها كـ JSON files في `public/` وجلبها عند الحاجة فقط
   - توفير ~200 KB من JS bundle

3. **توحيد ملفات Lottie المكررة**:
   - إزالة المكرر بين `public/lottie/` و `frontend/public/lottie/`

4. **استبدال Inline Styles بـ CSS classes**:
   - تدريجياً في المكونات الجديدة، بدء بـ `parent/page.tsx`

5. **توسيع `readingData.ts`**:
   - من 3 دروس إلى على الأقل 20 درس تغطي كل المقاطع والكلمات الأساسية

### تحسينات اختيارية

1. **إضافة اختبارات**: Jest unit tests للـ utility functions، Cypress للـ E2E
2. **إضافة CMS أو JSON system** لتمكين إضافة محتوى بدون code deployment
3. **Error Boundaries** في React
4. **تحسين Accessibility** في ألعاب التعلم
5. **Storybook** لتوثيق المكونات
6. **قاعدة بيانات لحفظ تقدم الطالب** بدل localStorage فقط

---

## 10. توصية نهائية: هل يمكن الاستفادة من هذا الكود في jamea-curriculum؟

### ما يمكن نقله مباشرة ✅

| الأصل | الوجهة | الملاحظة |
|-------|--------|---------|
| `frontend/src/data/db.ts` | قاعدة بيانات المنهج | بيانات الـ 28 حرف كاملة ومنظمة |
| `frontend/src/data/stageData.ts` | بيانات المراحل | السكون، الشدة، التنوين، المدود |
| `frontend/src/data/verbLabData.ts` | بيانات الأفعال | 20 فعل × 3 أزمنة |
| `frontend/src/types/letter.ts` | TypeScript interfaces | جيدة وقابلة للاستخدام |
| `supabase/migrations/` | DB schema | RLS كاملة، auth foundation قوية |
| `frontend/public/lottie/` | ملفات الانيميشن | قابلة للاستخدام مباشرة |
| `frontend/src/lib/api/client.ts` | HTTP client | جيد للبناء عليه |
| فلسفة منطق الألعاب | إعادة كتابة مُعاد هيكلتها | المنطق جيد، التنفيذ يحتاج إعادة هيكلة |

### ما يحتاج إعادة كتابة ⚠️

| الأصل | السبب |
|-------|-------|
| `letter/[id]/page.tsx` | God component — يجب تقسيمه |
| `parent/page.tsx` | God component — يجب تقسيمه |
| جميع Inline Styles | استبدالها بـ Tailwind أو CSS Modules |
| `AppContext.tsx` | يدمج auth + preferences + modal — يجب تقسيمه |
| `lottieData.ts` | نقله لـ JSON files ديناميكية |

### ما يجب تجاهله تماماً ❌

| الأصل | السبب |
|-------|-------|
| `src/scripts/main.js` (657 KB) | كود قديم، Vanilla JS |
| `src/scripts/verb-lab.js` (213 KB) | كود قديم، Vanilla JS |
| `src/styles/main.css` (311 KB) | CSS قديم |
| `frontend/src/data/verbLabLegacyHtml.ts` | HTML خام في TypeScript — anti-pattern |
| `PROGRESS.md` | فارغ، لا قيمة له |
| `.superpowers/brainstorm/` | ملفات تجريبية |

---

## 11. خريطة الملفات الكاملة

```
project1/
│
├── 📄 package.json              — Root: Vite config للـ legacy build
├── 📄 index.html                — Legacy HTML entry (378 KB!)
├── 📄 PROGRESS.md               — سجل تقدم (فارغ حالياً)
├── 📄 copy-classic-scripts.cjs  — Script لنسخ الملفات القديمة
├── 🖼️ logo-optimized.png       — شعار المنصة
│
├── 📁 src/                      — ⚠️ كود LEGACY قديم
│   ├── scripts/
│   │   ├── main.js              — ❌ 657 KB Vanilla JS — legacy
│   │   ├── verb-lab.js          — ❌ 213 KB Vanilla JS — legacy
│   │   ├── space-bg.js          — خلفية فضاء للـ legacy
│   │   ├── auth-session.js      — auth للـ legacy
│   │   ├── audit-missingwords.js — script تدقيق
│   │   ├── audit-stage-data.js  — script تدقيق
│   │   └── i18n.js              — ترجمة للـ legacy
│   └── styles/
│       ├── main.css             — ❌ 311 KB CSS legacy
│       ├── verb-lab.css         — 110 KB CSS legacy
│       └── space-bg.css         — CSS للخلفية
│
├── 📁 public/                   — Assets للـ legacy
│   ├── favicon.ico
│   └── lottie/                  — ⚠️ مكرر مع frontend/public/lottie/
│       └── (35+ JSON files)
│
├── 📁 backend/                  — ✅ NestJS Backend
│   ├── package.json             — NestJS 11 dependencies
│   ├── tsconfig.json            — TypeScript config
│   ├── nest-cli.json            — NestJS CLI config
│   └── src/
│       ├── main.ts              — Bootstrap: CORS, Validation, Swagger
│       ├── app.module.ts        — Root module
│       ├── app.controller.ts    — Health check endpoint
│       ├── app.service.ts       — App service
│       ├── auth/
│       │   ├── auth.module.ts   — Auth module imports
│       │   ├── auth.controller.ts — POST /auth/login, /auth/student-login
│       │   ├── auth.service.ts  — loginWithSupabaseToken, loginWithStudentCode
│       │   ├── jwt-auth.guard.ts — JWT validation guard
│       │   ├── jwt.strategy.ts  — Passport JWT strategy
│       │   ├── roles.guard.ts   — Role-based access control
│       │   └── dto/
│       │       ├── login-adult.dto.ts   — DTO لتسجيل دخول الكبار
│       │       └── login-student.dto.ts — DTO لتسجيل دخول الطالب
│       ├── common/decorators/
│       │   └── roles.decorator.ts — @Roles() decorator
│       └── supabase/
│           ├── supabase.module.ts  — Supabase module
│           └── supabase.service.ts — db/adminDb clients + verifyToken
│
├── 📁 frontend/                 — ✅ Next.js 16 App
│   ├── package.json             — Next.js 16.2.4, React 19 dependencies
│   ├── next.config.ts           — Turbopack config
│   ├── tsconfig.json            — TypeScript config
│   ├── vercel.json              — Vercel deployment config
│   ├── CLAUDE.md                — (فارغ تقريباً — 11 bytes)
│   ├── AGENTS.md                — إرشادات للـ AI agents
│   │
│   ├── public/
│   │   ├── logo-optimized.png   — ⚠️ مكرر من root
│   │   └── lottie/              — 30+ Lottie JSON للأفعال
│   │
│   └── src/
│       ├── app/
│       │   ├── layout.tsx       — Root layout: RTL, fonts, providers, Phaser
│       │   ├── page.tsx         — Home page → LoginExperience
│       │   ├── globals.css      — Global CSS variables
│       │   ├── main.css         — ⚠️ 166 KB — CSS رئيسي
│       │   ├── verb-lab.css     — ⚠️ 107 KB — CSS مختبر الأفعال
│       │   ├── page.module.css  — Home page styles
│       │   ├── (auth)/login/
│       │   │   └── page.tsx     — Login page (wraps LoginExperience)
│       │   ├── auth/callback/
│       │   │   └── route.ts     — OAuth callback handler
│       │   ├── dashboard/
│       │   │   └── page.tsx     — اختيار المادة (عربي/قرآن/دراسات)
│       │   ├── parent/
│       │   │   └── page.tsx     — ⚠️ 20 KB — إدارة حسابات الأطفال
│       │   └── journey/arabic/
│       │       ├── page.tsx     — خريطة الرحلة العربية (5 nodes)
│       │       ├── [stage]/page.tsx — صفحة مرحلة الدياكريتيكس
│       │       ├── letter/[id]/page.tsx — ⚠️ 19 KB — صفحة الحرف كاملة
│       │       ├── reading/page.tsx — مرحلة القراءة
│       │       └── verb-lab/page.tsx — مختبر الأفعال
│       │
│       ├── components/
│       │   ├── Games/
│       │   │   └── ColorMixerGame.tsx — لعبة مزج الألوان (550 سطر)
│       │   ├── LetterSections/
│       │   │   ├── LetterDetective.tsx — لعبة المحقق (visual+sound+spy)
│       │   │   ├── MemoryGame.tsx      — لعبة الذاكرة
│       │   │   ├── MissingWordGame.tsx — الكلمة الناقصة
│       │   │   ├── MotorsSection.tsx   — حركات حسية
│       │   │   ├── SpeedReadGame.tsx   — لعبة السرعة
│       │   │   ├── SpinWheelGame.tsx   — عجلة الدوران
│       │   │   └── XOWordGame.tsx      — لعبة XO للمقاطع
│       │   ├── Navigation/
│       │   │   └── AppNav.tsx  — شريط التنقل الرئيسي
│       │   ├── ReadingStages/
│       │   │   ├── ReadingStageLesson.tsx — درس القراءة (4 phases)
│       │   │   ├── SentenceBuilder.tsx    — بناء الجمل
│       │   │   ├── SyllableExercise.tsx   — تمرين المقاطع
│       │   │   └── WordReadExercise.tsx   — تمرين الكلمات
│       │   ├── SpecialLesson/
│       │   │   └── SpecialLessonPanel.tsx — لوحة الدرس الخاص
│       │   ├── StageSections/
│       │   │   ├── StageScreen.tsx         — شاشة مرحلة (15 قسم)
│       │   │   ├── StageDetectiveSection.tsx
│       │   │   ├── StageHero.tsx
│       │   │   ├── StageMissingMarkGame.tsx
│       │   │   ├── StageMotorsSection.tsx
│       │   │   └── StageQuestionTools.tsx
│       │   ├── Tools/
│       │   │   ├── GrammarRules.tsx   — قواعد نحوية
│       │   │   ├── QuranPuzzle.tsx    — لغز قرآني
│       │   │   ├── ToolsOverlay.tsx   — overlay للأدوات
│       │   │   └── WordBuilder.tsx    — بناء الكلمات
│       │   └── VerbLab/
│       │       ├── VerbConjugation.tsx — تصريف الأفعال
│       │       ├── VerbQuiz.tsx        — اختبار الأفعال
│       │       └── VerbStory.tsx       — قصة الفعل
│       │
│       ├── context/
│       │   └── AppContext.tsx  — Global state: auth + stars + theme + language
│       │
│       ├── data/
│       │   ├── db.ts            — ✅ 64 KB — بيانات الـ 28 حرف كاملة
│       │   ├── stageData.ts     — ✅ 13 KB — بيانات السكون/الشدة/التنوين/المدود
│       │   ├── verbLabData.ts   — ✅ 11 KB — 20 فعل مع تصريفاتها
│       │   ├── lottieData.ts    — ⚠️ 205 KB — Lottie data مضمنة في bundle
│       │   ├── readingData.ts   — ⚠️ 1.5 KB — فقط 3 دروس نموذجية
│       │   ├── letterSectionData.ts — تعريف أقسام الحرف (14 قسم)
│       │   ├── maddData.ts      — بيانات المدود
│       │   ├── shaddaData.ts    — بيانات الشدة
│       │   ├── sukoonData.ts    — بيانات السكون
│       │   ├── tanweenData.ts   — بيانات التنوين
│       │   ├── wordBuilderData.ts — بيانات بناء الكلمات
│       │   └── verbLabLegacyHtml.ts — ❌ HTML خام في TypeScript
│       │
│       ├── features/
│       │   ├── auth/
│       │   │   ├── api.ts       — Auth API calls
│       │   │   ├── store.ts     — Zustand auth store
│       │   │   ├── types.ts     — Auth types
│       │   │   └── components/
│       │   │       ├── AdultLoginForm.tsx — نموذج تسجيل دخول الكبار
│       │   │       ├── AdultLoginForm.module.css
│       │   │       ├── LoginExperience.tsx — تجربة الـ login الكاملة
│       │   │       └── LoginExperience.module.css
│       │   └── parent/
│       │       └── api.ts       — Parent API calls
│       │
│       ├── lib/
│       │   ├── api/client.ts    — HTTP client مع TypeScript generics
│       │   ├── speech.ts        — speakAr() — Text-to-Speech
│       │   └── supabase/
│       │       ├── client.ts    — Supabase browser client
│       │       └── server.ts    — Supabase server client
│       │
│       ├── proxy.ts             — ⚠️ غير واضح الغرض (360 bytes)
│       └── types/
│           └── letter.ts        — TypeScript interfaces للحروف
│
├── 📁 supabase/migrations/
│   └── 20260426000000_parent_secure_auth_foundation.sql — ✅ DB schema كامل
│
├── 📁 documentation/
│   └── architecture_state.md   — وثيقة معمارية كاملة (45 KB)
│
├── 📁 docs/
│   ├── supabase-parent-auth-foundation.md — توثيق auth
│   ├── superpowers/specs/2026-04-26-parent-secure-auth-foundation-design.md
│   └── screenshots/             — صور للواجهة
│
└── 📁 .superpowers/brainstorm/  — ملفات تجريبية للـ AI codex
    └── codex-live{1,2,3}/       — تجارب Codex
```

---

## 12. ملخص تنفيذي سريع

| المقياس | القيمة |
|---------|---------|
| **إجمالي سطور الكود المحلل** | ~15,000+ سطر (frontend + backend TypeScript/TSX) |
| **عدد المشاكل الحرجة** | 4 مشاكل (rate limiting، CORS، access code generation، legacy codebase) |
| **درجة الصحة العامة** | **6.5 / 10** |
| **أهم 3 نتائج** | 1) محتوى تعليمي قوي وكامل للـ 28 حرف ✅  2) ازدواجية معمارية خطيرة (legacy + modern) ❌  3) لا rate limiting على auth ❌ |
| **توصية** | قابل للاستخدام كأساس — المحتوى ممتاز، الهيكل يحتاج تنظيف |
