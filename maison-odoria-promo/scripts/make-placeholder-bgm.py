#!/usr/bin/env python3
"""Placeholder BGM: calm luxury bed at exactly 110 BPM (numpy only, deterministic).

Writes public/audio/bgm/placeholder-110bpm.mp3 (+ .wav) and analysis/beat_data.json.
Replace the mp3 with your licensed track later, then re-run scripts/analyze-beats.py
and update SOURCE_BEAT0 / BPM in src/timeline.ts.

Arrangement (beats @110 BPM, 1 beat = 0.54545 s):
  0-9    pad + soft sub-kick on every beat (hero reveal)
  9-15   + rim tick on beats 2/4, shaker 8ths (macro notes)
  15-19  riser swell, kick on 15 / 17 only (wordmark draws)
  19     accent: deep hit + bell (wordmark completes)
  20-27.5 pad + kick, bell on 22.5 (CTA tap), fade tail
"""
import json, os, subprocess
import numpy as np

SR = 48000
BPM = 110.0
T = 60.0 / BPM
BEAT0 = 0.0          # first beat at t = 0 s (exact by construction)
DUR = 15.6           # a little longer than the 15 s video
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(110)  # fixed seed → identical file every run

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = os.path.join(root, 'public', 'audio', 'bgm')
ana_dir = os.path.join(root, 'analysis')
os.makedirs(out_dir, exist_ok=True); os.makedirs(ana_dir, exist_ok=True)

def beat_t(n): return BEAT0 + n * T
def env_ad(x, a, d):
    """attack/decay envelope over local time x (s)."""
    e = np.where(x < a, x / a, np.exp(-(x - a) / d))
    return np.where(x < 0, 0, e)

mix = np.zeros((N, 2))

# --- pad: D minor 9 voicing, slow chorus, two chords (Dm9 → Bbmaj7) ---
def pad(freqs, start, end, gain):
    seg = (t >= start) & (t < end + 1.5)
    x = t[seg] - start
    length = end - start
    e = np.clip(x / 1.2, 0, 1) * np.clip((length + 1.5 - x) / 1.5, 0, 1)
    sigL = np.zeros_like(x); sigR = np.zeros_like(x)
    for i, f in enumerate(freqs):
        det = 1 + 0.0025 * np.sin(2 * np.pi * 0.21 * x + i)
        ph = 2 * np.pi * f * det * x
        tone = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
        sigL += tone * (1 + 0.15 * np.sin(i)); sigR += tone * (1 - 0.15 * np.sin(i))
    mix[seg, 0] += gain * e * sigL / len(freqs)
    mix[seg, 1] += gain * e * sigR / len(freqs)

Dm9 = [73.42, 110.0, 174.61, 220.0, 261.63, 329.63]
Bbmaj7 = [58.27, 116.54, 174.61, 220.0, 293.66, 349.23]
pad(Dm9, 0, beat_t(9), 0.30)
pad(Bbmaj7, beat_t(9), beat_t(15), 0.30)
pad(Dm9, beat_t(15), beat_t(27.5), 0.32)

# --- soft sub kick (sine drop 90→45 Hz) ---
def kick(n, gain):
    s = beat_t(n); i0 = int(s * SR); L = int(0.45 * SR)
    if i0 >= N: return
    x = np.arange(min(L, N - i0)) / SR
    f = 45 + 45 * np.exp(-x / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = gain * np.sin(ph) * env_ad(x, 0.002, 0.16)
    mix[i0:i0 + len(x), :] += y[:, None]

# --- rim tick (bandpassed noise click) ---
def tick(n, gain):
    s = beat_t(n); i0 = int(s * SR); L = int(0.08 * SR)
    if i0 >= N: return
    x = np.arange(min(L, N - i0)) / SR
    nz = rng.standard_normal(len(x))
    nz = np.diff(np.concatenate([[0], nz]))  # crude high-pass
    y = gain * nz * env_ad(x, 0.001, 0.018)
    mix[i0:i0 + len(x), 0] += y * 0.8; mix[i0:i0 + len(x), 1] += y

# --- bell (gold accent): inharmonic partials, long decay ---
def bell(n, gain, f0=587.33):
    s = beat_t(n); i0 = int(s * SR); L = int(2.8 * SR)
    if i0 >= N: return
    x = np.arange(min(L, N - i0)) / SR
    y = np.zeros_like(x)
    for r, a, d in [(1, 1, 1.4), (2.76, 0.45, 0.6), (5.4, 0.2, 0.3), (8.93, 0.08, 0.15)]:
        y += a * np.sin(2 * np.pi * f0 * r * x) * env_ad(x, 0.003, d)
    mix[i0:i0 + len(x), 0] += gain * y; mix[i0:i0 + len(x), 1] += gain * y * 0.9

for n in range(0, 15): kick(n, 0.55 if n % 4 == 0 else 0.38)
for n in (15, 17): kick(n, 0.4)
kick(19, 0.85)
for n in range(20, 28): kick(n, 0.42 if n % 2 == 1 else 0.36)
for n in range(9, 15):
    if n % 2 == 1: tick(n, 0.10)
for k in range(18, 30): tick(k / 2, 0.035)  # shaker 8ths in the macro section (beats 9..14.5)
bell(0, 0.10, 440.0)
bell(19, 0.16)
bell(22.5, 0.10, 880.0)

# --- riser 16→20: filtered noise swell ---
s0, s1 = beat_t(15), beat_t(19)
seg = (t >= s0) & (t < s1)
x = (t[seg] - s0) / (s1 - s0)
nz = rng.standard_normal(seg.sum())
k = np.ones(40) / 40
nz = nz - np.convolve(nz, k, mode='same')
mix[seg, :] += (0.06 * x ** 2.2 * nz)[:, None]

# master fade-out after beat 26, normalize
fade = np.clip((DUR - t) / (DUR - beat_t(26)), 0, 1)
mix *= fade[:, None]
mix /= np.max(np.abs(mix)) / 0.89

wav = os.path.join(out_dir, 'placeholder-110bpm.wav')
pcm = (mix * 32767).astype('<i2')
import wave
with wave.open(wav, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
mp3 = os.path.join(out_dir, 'placeholder-110bpm.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '192k', mp3], check=True)
os.remove(wav)

json.dump({
    'file': 'public/audio/bgm/placeholder-110bpm.mp3',
    'bpm': BPM, 'beat_interval_s': T, 'beat0_s': BEAT0, 'by_construction': True,
    'accents': {'wordmark_hit_beat': 19, 'cta_bell_beat': 22.5},
    'kick_beats': list(range(0, 15)) + [15, 17, 19] + list(range(20, 28)),
}, open(os.path.join(ana_dir, 'beat_data.json'), 'w'), indent=2)
print('wrote', mp3)
