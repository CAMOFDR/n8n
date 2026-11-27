---
name: stickman-animation-video
description: "إنشاء فيديو ستيك مان (رسوم خطية) لقصص أو شرح كوميدي أو تحفيزي أو تعليمي، بهيكل مفاصل ووضعيات مفتاحية ومشي وتعابير وفقاعات حوار باستخدام Remotion. Stickman / stick figure animation video with rig, key poses, walk cycle, expressions, speech bubbles."
---

# فيديو ستيك مان

قبل البدء اقرأ `video-studio` لمعرفة المقاسات ومسار العمل. الأسلوب: خطوط سوداء سميكة بأطراف دائرية على خلفية فاتحة، ولون مميّز واحد لكل شخصية (وشاح أو قبعة) حتى يفرّق المشاهد بينها.

## 1) الهيكل (Rig)
كل شخصية نظام مفاصل هرمي، وزوايا الأطراف بالدرجات:
```ts
// src/components/stickman/types.ts
export type Pose = {
  x: number; y: number;          // موضع الحوض في المشهد
  lean: number;                  // ميل الجذع
  head: number;                  // دوران الرأس
  lShoulder: number; lElbow: number; rShoulder: number; rElbow: number;
  lHip: number; lKnee: number;   rHip: number; rKnee: number;
  scale?: number; flip?: boolean; // flip للاتجاه يميناً أو يساراً
};
export const DIM = { torso: 90, upperArm: 45, foreArm: 42, thigh: 55, shin: 52, head: 26, stroke: 9 };
```
لا تحسب مواضع المفاصل يدوياً بالمثلثات. ارسم كل عظمة داخل `<g transform="rotate(angle)">` متداخلة. الذراع: `<g transform={`translate(shoulder) rotate(${s})`}><line .../><g transform={`translate(0,${upper}) rotate(${e})`}><line .../></g></g>`. الدوران المتداخل هو أسهل طريقة لهيكل صحيح.

```tsx
// src/components/stickman/Stickman.tsx (المبدأ)
const Limb: React.FC<{a:number;b:number;l1:number;l2:number;c:string}> = ({a,b,l1,l2,c}) => (
  <g transform={`rotate(${a})`}>
    <line x1={0} y1={0} x2={0} y2={l1} stroke={c} strokeWidth={DIM.stroke} strokeLinecap="round"/>
    <g transform={`translate(0 ${l1}) rotate(${b})`}>
      <line x1={0} y1={0} x2={0} y2={l2} stroke={c} strokeWidth={DIM.stroke} strokeLinecap="round"/>
    </g>
  </g>
);
// الجذع يبدأ من الحوض (0,0) صاعداً إلى الكتف (0,-torso).
// الساقان من الحوض، والذراعان من الكتف، والرأس دائرة فوق الكتف.
```

## 2) مكتبة وضعيات جاهزة (poses.ts)
عرّف وضعيات مسمّاة واستعملها كإطارات مفتاحية: `stand` (وقوف)، `wave` (تلويح)، `think` (يد على الذقن)، `point` (إشارة)، `shrug` (حيرة)، `celebrate` (ذراعان للأعلى)، `sad` (رأس منخفض وكتفان متدليان)، `run1`/`run2`، `sit`، `fall`، `facepalm`.

## 3) التحريك بين الوضعيات
```ts
// keyframes: [{f:0,pose:stand},{f:20,pose:wave},{f:50,pose:stand}]
export const poseAt = (frame:number, keys:{f:number;pose:Pose}[]) => {
  // ابحث عن المفتاحين المحيطين، واحسب t بـ Easing.inOut(Easing.cubic)،
  // ثم اعمل lerp لكل رقم في Pose. الحقل flip يأخذ قيمة المفتاح الأقرب.
};
```
- الحركة الحيّة تحتاج **تجاوزاً ثم رجوعاً (overshoot)**: أضف مفتاحاً وسيطاً يتجاوز الوضعية بـ 10–15° قبل الاستقرار.
- **التنفس في الخمول:** `lean += Math.sin(frame/12)*1.5` و`y += Math.sin(frame/12)*2` حتى لا تتجمد الشخصية.
- **الاستباق (anticipation):** قبل القفز انحنِ للأسفل 6–8 إطارات.

## 4) دورة المشي والجري
دورة المشي 24 إطاراً بالدوال الجيبية:
```ts
const p = (frame % 24) / 24 * Math.PI * 2;
lHip = Math.sin(p)*28; rHip = -lHip;
lKnee = Math.max(0, -Math.sin(p))*35; rKnee = Math.max(0, Math.sin(p))*35;
lShoulder = -lHip*0.8; rShoulder = -rHip*0.8; lElbow = rElbow = -15;
y += Math.abs(Math.cos(p))*-5; // ارتداد الجسم
x += speed; // 4–6 px/إطار للمشي، و12–16 للجري (دورة 14 إطاراً)
```

## 5) الوجه والتعابير
الرأس دائرة بداخلها عينان (نقطتان) وحاجبان (خطّان قصيران) وفم (path).
- التعابير: `happy` (فم قوس للأعلى)، `sad`، `angry` (حاجبان مائلان للداخل)، `shocked` (فم دائرة O وعينان أكبر)، `neutral`.
- الرمش كل 90–120 إطاراً: يتحول ارتفاع العين إلى 0 لمدة 3 إطارات.
- مزامنة الشفاه البسيطة: أثناء الكلام `mouthOpen = (Math.sin(frame*1.1)+1)/2` مضروباً في حجم الصوت إن توفر (`@remotion/media-utils` → `visualizeAudio`).

## 6) عناصر السرد
- **فقاعة حوار:** مستطيل بزوايا 24 مع ذيل مثلث نحو الرأس، تظهر بـ spring (scale 0→1)، والنص كلمة بكلمة.
- **فقاعة تفكير:** ثلاث دوائر صغيرة متصاعدة ثم سحابة.
- **رموز الحركة (motion lines):** خطوط قصيرة خلف الجسم عند الجري، ونجوم حول الرأس عند السقوط، و«!» و«?» فوق الرأس، وقطرات عرق.
- **الدعائم (props):** أشكال بسيطة بالخط نفسه (هاتف، لابتوب، كرسي، باب، لوحة). لا تستعمل صوراً واقعية.
- **الخلفية:** خط أرض بسيط مع عناصر قليلة (شجرة، مبنى) بخط رمادي أنحف حتى لا تنافس الشخصية.
- **الكاميرا:** تكبير (`scale` على الحاوية) عند لحظة الذروة، واهتزاز خفيف (3–5 إطارات) عند الصدمة.

## 7) البناء
1. اكتب السكربت كحوار: `[الشخصية] (التعبير، الحركة): «الجملة»`.
2. حوّله إلى `data.ts`: لكل مشهد مصفوفة مفاتيح وضعيات لكل شخصية، ونص الفقاعات بتوقيتاته، والمؤثرات.
3. التعليق الصوتي أو أصوات الشخصيات من ElevenLabs (صوت مختلف لكل شخصية). ضع التوقيتات حسب مدة كل مقطع (`getAudioDurationInSeconds`).
4. المؤثرات الصوتية: whoosh للحركة السريعة، pop لظهور الفقاعة، thud للسقوط. يمكن توليدها بـ numpy (ضوضاء مع غلاف أُسّي).

## 8) فحص الجودة
- لا تنفصل المفاصل أبداً: صيّر لقطات ثابتة في منتصف الانتقالات.
- القدمان على خط الأرض أثناء الوقوف (لا انزلاق). عند المشي اجعل سرعة x متناسبة مع الخطوة.
- سماكة الخط ثابتة مع التكبير: استعمل `vectorEffect="non-scaling-stroke"` أو عوّض السماكة بقسمتها على scale.
- لا تضع أكثر من شخصيتين تتحركان في الوقت نفسه في الريلز العمودي.
