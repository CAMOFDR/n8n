---
name: audio-beat-sync
description: Analyse music or voice-over with librosa (tempo, beats, downbeats, onsets, loudness envelope, sections) and export a timing JSON that drives cuts and animation in Remotion, Manim, Blender, HyperFrames or ffmpeg edits. Use when the user wants cuts "on the beat", motion that reacts to music, audio-reactive visuals, a beat grid for an edit, or mentions librosa.
---

# Audio → timing map (librosa)

Motion that lands on the music is the cheapest way to make an edit feel intentional. This skill turns an audio file into a JSON timing map; the video tool then reads it.

## Setup (once)
```bash
pip install librosa soundfile numpy   # ffmpeg recommended for mp3/m4a
```

## Workflow
1. Run the analyser:
   ```bash
   python scripts/beat_map.py music.mp3 --fps 30 --out beats.json
   ```
   Output (seconds and frames for every list):
   - `tempo`, `duration`
   - `beats` – every beat; `downbeats` – every 4th beat starting at the strongest phase (bar starts)
   - `onsets` – transients (hits, syllables) – good for text pops
   - `strong_onsets` – top 15% onsets by strength – good for big hits / flashes
   - `sections` – rough structure changes (intro / drop / outro candidates)
   - `energy` – RMS per video frame, normalised 0–1 – drive scale/glow/shake
2. **Plan cuts from the map**, not by guessing:
   - Scene changes on `downbeats` (every bar, or every 2 bars for calm music).
   - Secondary motion (text pops, icon bounces) on `beats` or `onsets`.
   - One big moment on the largest `strong_onsets` value / first section change (the "drop").
   - Hold at least 0.4 s between cuts; for fast tempos (>140 BPM) cut on every 2nd beat.
3. **Use it in the target tool**:
   - **Remotion**: import the JSON; `const isHit = beats.frames.some(f => Math.abs(frame - f) < 2)`; scale with `interpolate(energy[frame], [0,1], [1,1.08])`. Put each `<Sequence from={downbeatFrame}>`.
   - **Manim**: `run_time = next_beat - current_beat`; `self.wait()` to fill gaps.
   - **Blender (via Blender MCP)**: insert keyframes at `frame` values from the map.
   - **ffmpeg**: cut lists from `downbeats.seconds`.
4. Report tempo, number of bars and where the drop is, and show the cut plan before rendering.

## Voice-over
For narration, use `onsets` (syllable starts) and silent gaps: `python scripts/beat_map.py vo.wav --fps 30 --out vo.json`, then place visual changes at the start of pauses longer than 0.35 s (listed in `pauses`).

## Notes
- By default the script fits one **constant-tempo grid** to the whole track (beats weighted toward the kick/bass, bar starts = the heaviest low-end hit). This fixes the dynamic tracker's late start, drift and off-beat lock. For live/rubato music pass `--free-tempo`.
- Tempo may still double/halve on some tracks; if the beat feels too fast, use every 2nd beat. Mention this when it matters.
- Check the first 2–3 `downbeats` against the music before building on them.
- Never alter the user's audio file; write outputs next to it.
