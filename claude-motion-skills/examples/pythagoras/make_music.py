"""Synthesize a 26 s, 120 BPM backing track (no samples, no copyright): make_music.py out.wav"""
import sys
import wave

import numpy as np

SR, BPM, BARS = 44100, 120, 13
BEAT = 60 / BPM
N = int(SR * BEAT * 4 * BARS)
t_all = np.arange(N) / SR
mix = np.zeros(N)
rng = np.random.default_rng(7)


def add(sig, at, gain=1.0):
    i = int(at * SR)
    j = min(N, i + len(sig))
    mix[i:j] += gain * sig[: j - i]


def kick():
    t = np.arange(int(0.35 * SR)) / SR
    f = 45 + 75 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def hat():
    t = np.arange(int(0.06 * SR)) / SR
    n = rng.standard_normal(len(t))
    n = np.diff(n, prepend=0)  # crude high-pass
    return n * np.exp(-t * 60) * 0.25


def clap():
    t = np.arange(int(0.2 * SR)) / SR
    return rng.standard_normal(len(t)) * np.exp(-t * 25) * 0.35


def pad(freqs, dur):
    t = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) for f in freqs)
    env = np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.3)
    return s * env / len(freqs) * 0.18


chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]  # Am F C G
for bar in range(BARS):
    t0 = bar * 4 * BEAT
    add(pad(chords[(bar // 2) % 4], 4 * BEAT), t0)
    for b in range(4):
        tb = t0 + b * BEAT
        if bar < 12:
            add(kick(), tb, 1.0 if b == 0 else 0.6)
        if bar >= 2 and bar < 12:
            add(hat(), tb + BEAT / 2)
        if 6 <= bar < 12 and b in (1, 3):
            add(clap(), tb)

# riser into the drop at bar 6 (12 s) + impact
r0, r1 = 5 * 4 * BEAT, 6 * 4 * BEAT
t = np.arange(int((r1 - r0) * SR)) / SR
add(rng.standard_normal(len(t)) * (t / t[-1]) ** 2 * 0.25, r0)
add(kick(), r1, 1.4)

mix /= np.max(np.abs(mix)) * 1.1
fade = int(2 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
pcm = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else "music.wav", "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("ok", len(pcm) / SR, "s")
