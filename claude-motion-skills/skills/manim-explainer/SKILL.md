---
name: manim-explainer
description: Make mathematical, scientific and technical explainer animations with Manim Community (Python) and render them to MP4, vertical (1080x1920) or horizontal. Use when the user asks for a math/physics/algorithm/data explainer, equation animation, graph or geometry animation, "3Blue1Brown-style" motion, or mentions Manim. Supports Arabic text via Text() with an Arabic font.
---

# Manim explainer videos

Manim Community (`pip install manim`) turns Python scenes into precise, vector-clean animation. Use it when the subject is *structure*: equations transforming, graphs being drawn, shapes morphing, algorithms stepping. For UI/product promos prefer Remotion; for 3D scenes prefer Blender.

## Setup (once)
```bash
# system deps: ffmpeg + cairo + pango (Linux: apt install ffmpeg libcairo2-dev libpango1.0-dev; macOS: brew install ffmpeg cairo pango)
python3 -m venv ~/.venvs/manim && ~/.venvs/manim/bin/pip install manim   # a venv avoids system-pip build errors
~/.venvs/manim/bin/manim checkhealth   # optional
# then call ~/.venvs/manim/bin/manim (or activate the venv) in the commands below
```
LaTeX (`MathTex`, `Tex`) needs a TeX install (texlive / MacTeX). Without LaTeX, use `Text()` and `MathTex` is unavailable — say so and fall back to `Text`.

## Workflow
1. **Plan beats** before coding: list 4–8 beats (one idea each), with seconds per beat. Total length comes from the user or narration.
2. **Pick a look** (don't default to black + white every time):
   - *Chalk*: `#1E2A24` bg, off-white strokes, yellow accent.
   - *Paper*: `#F4EFE6` bg, ink `#1B1B1B`, red accent `#D7263D`.
   - *Neon*: `#0B0F1A` bg, cyan `#3DF5FF` + magenta `#FF3DCB`.
   Set `config.background_color` and a 2–3 colour palette as constants.
3. **Write one file** `scene.py` with one `Scene` subclass per beat or one long scene. Use `scripts/template_scene.py` as a start.
4. **Render a low-quality preview** first: `manim -ql scene.py Main`, look at frames, then final render.
5. **Final render**:
   - horizontal: `manim -qh scene.py Main` (1920x1080 @60)
   - vertical reel: `manim -qh -r 1080,1920 --fps 30 scene.py Main`
   Output lands in `media/videos/scene/<quality>/Main.mp4`.

## Craft rules
- One focal change at a time; everything else holds still. Use `self.wait()` so the eye catches up (0.5–1.5 s).
- Prefer transforms over fade-out/fade-in: `TransformMatchingTex`, `ReplacementTransform`, `Indicate`, `Circumscribe`.
- `rate_func=smooth` for most moves, `there_and_back` for emphasis, `linear` only for constant drawing.
- Keep text ≥ 36 px equivalent on vertical video; keep 8% safe margins (`to_edge(buff=0.6)`).
- Use `ValueTracker` + `always_redraw` for live numbers and moving points on graphs.
- Sync to audio: compute beat/onset times with the `audio-beat-sync` skill, then set each `run_time`/`wait` from those timestamps. Add music with `self.add_sound("music.mp3")` or mux with ffmpeg after.

## Arabic text
Manim's `Text` uses Pango, which shapes Arabic correctly: `Text("مرحبا بالعالم", font="Noto Naskh Arabic")`. Install the font on the system first. Do not split Arabic strings into per-letter mobjects (it breaks joining); animate whole words with `Write` or `FadeIn(shift=UP*0.2)`. **Known Manim bug:** a digit (Arabic ٤ or Western 4) in the middle of an Arabic sentence makes `Text` drop the words before it ("ضع ٤ نسخ" renders as "نسخ"). Write numbers as words ("أربع"), or put the number in its own `Text` placed next to the sentence. Latin math at the *end* of a sentence ("الفراغ = a² + b²") renders fine. Always check a still of every caption. `MathTex` cannot hold Arabic — put Arabic labels in a separate `Text` next to the formula.

## Example
`../../examples/pythagoras/` is a full vertical Arabic reel: a visual proof of Pythagoras cut to a 120 BPM track via `audio-beat-sync` (`scene.py`, `make_music.py`).

## Deliver
Report the output path, duration (`ffprobe -v error -show_entries format=duration -of csv=p=0 file.mp4`) and the look you chose, and offer one alternative look.
