# مهارات الموشن جرافيك و3D لـ Claude Code

| # | الأداة | النوع | ماذا تفعل |
|---|---|---|---|
| 1 | Lemo Opuscar | إضافة رسمية | 99 ستايل فيلم جاهز، كل فيلم مصنوع بالكود |
| 2 | Manim | مهارة `manim-explainer` (من هذا المجلد) | فيديوهات شرح رياضية وعلمية |
| 3 | pixelfx | إضافة رسمية | 244 مؤثر بكسل آرت (نار، انفجارات، سحر…) |
| 4 | librosa | مهارة `audio-beat-sync` (من هذا المجلد) | تحليل الموسيقى وضبط القطع والحركة على الإيقاع |
| 5 | Video ShotCraft | إضافة رسمية (مفعّلة عندك أصلًا) | فيديوهات منتج سينمائية بـ Remotion |
| 6 | Blender MCP | خادم MCP | Claude يتحكم في Blender ويبني مشاهد 3D |
| 7 | React Three Rapier | مهارة `r3f-physics-motion` (من هذا المجلد) | حركة 3D بالفيزياء: سقوط واصطدام وارتداد |

## التثبيت على جهازك (أمر واحد)
```bash
bash install.sh
```
يثبّت السكربت الإضافات الثلاث الرسمية، وينسخ المهارات الثلاث إلى `~/.claude/skills/`، ويثبّت Manim وlibrosa في بيئة بايثون مستقلة، ويجهّز Blender MCP.

**المتطلبات:** Claude Code وffmpeg. Manim يحتاج أيضًا cairo وpango. Blender MCP يحتاج برنامج Blender وأداة `uv`.

## استخدام المهارات على claude.ai
ارفع ملفات الـ zip الموجودة في `dist/` من: Settings ← Capabilities ← Skills.

## أمثلة طلبات
- «اعمل فيلم 30 ثانية بستايل Neon Tubes عن مطعمي» (Lemo Opuscar)
- «اشرح نظرية فيثاغورس في فيديو عمودي بـ Manim بستايل الورق»
- «حلّل الأغنية music.mp3 واقطع المشاهد على الإيقاع» (audio-beat-sync)
- «اعمل لقطة 3D تسقط فيها علب المنتج وتتراكم، فيديو 10 ثوانٍ» (r3f-physics-motion)
- «ابنِ في Blender غرفة low-poly بإضاءة مسائية» (Blender MCP)
- «أضف مؤثر frost nova بكسل آرت» (pixelfx)
