---
name: 3d-motion-video
description: "إنشاء فيديو ثلاثي الأبعاد (منتج يدور، نص ثلاثي الأبعاد، مجسمات وأشكال هندسية، كاميرا متحركة، إضاءة، جزيئات، نماذج GLB) باستخدام Remotion مع Three.js وReact Three Fiber. 3D motion graphics, 3D product showcase, 3D text, camera animation, GLTF models."
---

# فيديو موشن ثلاثي الأبعاد

اقرأ `video-studio` أولاً. التقنية: `@remotion/three` مع `@react-three/fiber` و`@react-three/drei` و`three`.

## 1) الإعداد
```bash
npm i @remotion/three @react-three/fiber @react-three/drei three
npm i -D @types/three
```
```tsx
import {ThreeCanvas} from '@remotion/three';
const {width, height} = useVideoConfig();
<ThreeCanvas width={width} height={height} camera={{fov: 35, position: [0, 0, 8]}}>
  <ambientLight intensity={0.4}/>
  <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow/>
  <Scene/>
</ThreeCanvas>
```
- **كل حركة من `useCurrentFrame()`** داخل المكوّنات. لا تستعمل `useFrame` من R3F لأنها لا تتزامن مع التصيير.
- حمّل النماذج بـ `useGLTF(staticFile('model.glb'))` من drei. الـ Suspense مدعوم في ThreeCanvas.

## 2) العناصر الشائعة
| العنصر | التنفيذ |
|---|---|
| **منتج يدور** | نموذج GLB (من المستخدم)، `rotation.y = frame*0.02`، مع منصة دائرية وظل (`ContactShadows`) |
| **منتج من صورة** | صورة PNG بخلفية شفافة على `<mesh><planeGeometry/>` مع `meshBasicMaterial transparent` وحركة parallax بطبقات |
| **نص ثلاثي الأبعاد** | `Text3D` من drei مع خط JSON (حوّل TTF بـ facetype.js). العربية ضعيفة الدعم في Text3D، فاستعمل `Text` من drei (troika) مسطحاً في فضاء 3D، فهو يدعم RTL والاتصال |
| **أشكال هندسية** | torus, icosahedron, rounded box (`RoundedBox`) بمواد `meshPhysicalMaterial` (زجاج: transmission 1، roughness 0.1) |
| **جزيئات** | `Points` مع BufferGeometry من مواضع `random(seed)` |
| **بيئة وانعكاسات** | `Environment preset="studio"` أو `"city"` من drei. يحتاج شبكة لتحميل HDR، فإن فشل استعمل `Lightformer` محلية |

## 3) الكاميرا
- حرّك الكاميرا بمسارات: orbit (دائرة حول المنتج)، وdolly-in (اقتراب)، وcrane (صعود مع النظر للأسفل).
- اضبطها من frame داخل مكوّن يستعمل `useThree(({camera}) => camera)`، ثم `camera.position.set(...)` و`camera.lookAt(0,0,0)`.
- easing ناعم دائماً (`Easing.inOut(Easing.cubic)`). الحركة الخطية في 3D تبدو آلية.

## 4) الإضاءة الاحترافية
- **ثلاث نقاط:** key (رئيسي، قوي، جانبي)، وfill (معاكس، أضعف بنصف)، وrim (من الخلف لفصل المنتج عن الخلفية).
- خلفية متدرجة داكنة مع ضباب (`<fog attach="fog" args={[bg, 8, 20]}/>`) للعمق.

## 5) الأداء والتصيير
- التصيير بـ WebGL يحتاج GPU أو ANGLE: `--gl=angle` (أو `--gl=swangle` في البيئات بلا GPU، وهو أبطأ).
- قلّل الجودة أثناء المعاينة، وارفعها في التصيير النهائي (`dpr`، وعدد الجزيئات، ودقة الظلال).
- `--concurrency=1` إن ظهرت أخطاء ذاكرة WebGL.
- اختبر لقطة ثابتة أولاً: `npx remotion still ... --gl=angle --frame=60`.

## 6) دمج 2D مع 3D
- ضع `ThreeCanvas` في `AbsoluteFill`، وفوقه طبقة HTML للنصوص العربية والترجمة. هذا أسهل وأدق من النص داخل 3D.

## 7) فحص الجودة
- لا وميض بين الإطارات (z-fighting): باعد الأسطح المتقاربة.
- المنتج في منتصف الإطار وضمن الهامش الآمن في كل لحظة من حركة الكاميرا.
- الظلال لا تتقطع، والانعكاسات منطقية.
