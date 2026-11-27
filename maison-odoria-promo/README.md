# Maison Odoria — Oud Éternel · إعلان عمودي 15 ثانية

مشروع Remotion لإعلان عطر فاخر: **1080×1920 · 30fps · 450 إطاراً (15 ث)**، مُزامَن مع إيقاع **110 BPM**.
بُني بمهارة **video-shotcraft** بأسلوب Minimalist Luxury:
أسود فحمي `#0D0D0D` · ذهبي دافئ `#D4AF37` · أبيض عاجي `#F8F5F0`.

## التشغيل الفوري

```bash
npm install
npm run dev            # Remotion Studio → http://localhost:3000
npm run render         # out/odoria-promo.mp4        (مع الموسيقى + المؤثرات)
npm run render:nobgm   # out/odoria-promo-nobgm.mp4  (بدون موسيقى، المؤثرات باقية)
```

في Studio ستجد التركيبة الكاملة `OdoriaPromo` وكل لقطة منفردة (`Shot-1…Shot-4`) للمعاينة المركّزة.
الخصائص `bgm` و`sfx` قابلة للتبديل من لوحة Props.

## اللقطات الأربع (Shot Recipe Cards)

| # | اللقطة | بطاقة المكتبة | الإيقاع (beats) | الإطارات |
|---|--------|---------------|-----------------|----------|
| 1 | Hero Reveal — كشف سينمائي بحركة كاميرا 2.5D | `spotlight-hero-card` | 0 → 9 | 0–147 |
| 2 | Macro / Detail — العود والمسك | `depth-layer-moves` (multiplane parallax) | 9 → 15 | 147–245 |
| 3 | Kinetic Typography — الاسم والشعار | `letterspace-materialize` | 15 → 21 | 245–344 |
| 4 | CTA End Card — زر الطلب | `ui-strip-away-outro` | 21 → 27.5 | 344–450 |

- **S1:** ضوء كشاف يتجوّل ثم يثبت على الزجاجة (beat 2) ← دفع مائل 2.5D (rotY 34° / rotX 8°) ← ترتفع اللوحة وتطفو (beat 3) ← شعاع ذهبي يدور حول الحافة مرّتين ← تعود لمكانها (beat 8) ← الكاميرا ثابتة تماماً.
- **S2:** ثلاث طبقات عمق بسرعات 0.35 / 0.7 / 1.4: خلفية زجاجة ضبابية، بطاقتا ماكرو حادّتان (العود ← المسك) مع عناوين تظهر على beat 10 و12.5، وجزيئات ذهبية ضبابية في المقدمة.
- **S3:** حروف «MAISON ODORIA» تُرسم بخطوط ذهبية متصلة، **كل الحروف تبدأ وتنتهي في الإطار نفسه** (beat 16 ← 19، على ضربة الموسيقى)، ثم يظهر اسم العطر «OUD ÉTERNEL · عود الأبد».
- **S4:** يظهر زر «اطلب الآن · ORDER NOW» (beat 21.5) ← نقرة (beat 22.5) ← تتبخّر المعلومات الجانبية من الخارج إلى الداخل ← ينتقل الزر للوسط ويكبر مع توهّج ولمعة واحدة ← الشعار والموقع (beat 24) مع ثبات يتجاوز ثانية.

## Beat Sync

- مصدر التوقيت الوحيد هو `src/timeline.ts`. كل اللقطات والإشارات والمؤثرات مكتوبة بوحدة **beat** عبر `beatF(n)`.
- المؤثرات تُضبط على **ذروتها الداخلية** لا على بداية الملف (`peakF`)، فتقع الذروة على الإيقاع تماماً.
- فحص ما بعد الرندر: شبكة الموسيقى في الملف الناتج 109.98 BPM، وأقصى انحراف 4.6ms، وإزاحة المسار الصوتي 0.4ms، أي أن كل القطع تقع على إيقاعها بفارق أقل من إطار واحد.

### استبدال الموسيقى

1. ضع ملفك في `public/audio/bgm/` وعدّل `ASSETS.bgm` في `src/config/brand.ts`.
2. حلّل الإيقاع: `python3 scripts/analyze-beats.py public/audio/bgm/your-track.mp3 --bpm 110`
3. حدّث `BPM` و`SOURCE_BEAT0` في `src/timeline.ts`، وسيُعاد توزيع الفيلم كله تلقائياً.
4. بعد الرندر تحقّق مجدداً: `python3 scripts/analyze-beats.py out/odoria-promo.mp4`.

الموسيقى الحالية `placeholder-110bpm.mp3` مُولَّدة برمجياً (`npm run bgm:placeholder`): وسادة صوتية هادئة + kick ناعم + جرس عند الشعار وعند النقرة. هي مجرد placeholder.

## استبدال الصور والنصوص (ملف واحد)

كل النصوص ومسارات الأصول في **`src/config/brand.ts`**:

| الأصل | المسار الحالي | التوصية |
|-------|---------------|---------|
| الزجاجة | `public/images/bottle.svg` | PNG شفاف ≈1200×2000، الزجاجة في المنتصف |
| ماكرو العود | `public/images/oud.svg` | صورة 4:5 (≈1000×1250) |
| ماكرو المسك | `public/images/musk.svg` | صورة 4:5 |
| المونوغرام | `public/images/monogram.svg` | SVG/PNG مربّع |

الألوان والخطوط في `src/theme.ts`. الخطوط مضمّنة محلياً في `public/fonts` (Cormorant Garamond · Amiri · Jost، رخصة OFL)، فالمعاينة تعمل دون إنترنت.
حروف الشعار في S3 مرسومة بخط هيكلي داخل `src/components/SkeletonWordmark.tsx`. إذا غيّرت اسم الدار أضف الحروف الناقصة إلى `GLYPHS`.

## الهيكل

```
src/
  config/brand.ts         ← النصوص + مسارات الأصول (عدّل هنا)
  theme.ts                ← الألوان، الخطوط، مقاييس الكتابة
  timeline.ts             ← BPM، beatF، اللقطات، الإشارات، جدول SFX
  Main.tsx / Root.tsx     ← التركيبة الكاملة + كل لقطة منفردة
  shots/S1…S4*.tsx        ← اللقطات الأربع (كل لقطة تقبل props لتعديل النص)
  components/             ← PageCam2D، SkeletonWordmark، GoldButton، GoldDust، FilmFinish، helpers
  workbench.ts            ← manifest لمحرّر video-shotcraft المرئي
public/images · public/audio/{bgm,sfx} · public/fonts
scripts/make-placeholder-bgm.py · scripts/analyze-beats.py
```

المؤثرات الصوتية من مكتبة video-shotcraft (Mixkit Free License، استخدام تجاري مجاني).
Remotion له [رخصة مستقلة](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md): مجاني للأفراد والفرق الصغيرة.

> ملاحظة لبيئات Linux بدون اتصال: إذا تعذّر تنزيل Chrome Headless Shell أضف
> `--browser-executable=/path/to/chrome-headless-shell` لأوامر الرندر.
