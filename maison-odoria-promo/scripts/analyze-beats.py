#!/usr/bin/env python3
"""Beat-grid check (numpy only; for a full analysis use librosa per music-beat-sync.md).

usage: python3 scripts/analyze-beats.py <audio> [--bpm 110]
  - extracts kick-band (40–160 Hz) onsets, fits t_i = t0 + i*T by least squares
  - prints BPM / t0 / residual and the coverage of onsets on the integer-beat grid
Also usable on a rendered mp4 (audio track is decoded by ffmpeg) for the post-render check.
"""
import sys, subprocess, json
import numpy as np

def load(path, sr=22050):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4'), sr

def band_onsets(y, sr, lo, hi, hop=128, win=1024, thr=0.25):
    frames = 1 + (len(y) - win) // hop
    idx = np.arange(win)[None, :] + hop * np.arange(frames)[:, None]
    spec = np.abs(np.fft.rfft(y[idx] * np.hanning(win), axis=1))
    f = np.fft.rfftfreq(win, 1 / sr)
    e = spec[:, (f >= lo) & (f <= hi)].sum(axis=1)
    flux = np.maximum(0, np.diff(e, prepend=e[0]))
    flux /= flux.max() + 1e-9
    peaks = [i for i in range(1, len(flux) - 1)
             if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] > flux[i + 1]]
    # merge peaks closer than 80 ms
    out = []
    for p in peaks:
        if not out or (p - out[-1]) * hop / sr > 0.08: out.append(p)
    return np.array(out) * hop / sr + win / (2 * sr)  # centre-of-window correction

def main():
    path = sys.argv[1]
    bpm_hint = float(sys.argv[sys.argv.index('--bpm') + 1]) if '--bpm' in sys.argv else 110.0
    y, sr = load(path)
    on = band_onsets(y, sr, 40, 160)
    T0 = 60 / bpm_hint
    t_first = on[0]
    n = np.round((on - t_first) / T0)
    A = np.vstack([n, np.ones_like(n)]).T
    (T, t0), *_ = np.linalg.lstsq(A, on, rcond=None)
    res = on - (t0 + n * T)
    print(json.dumps({
        'file': path, 'kick_onsets': len(on), 'bpm': round(60 / T, 3), 't0_s': round(float(t0), 4),
        'max_residual_ms': round(float(np.abs(res).max() * 1000), 1),
        'mean_residual_ms': round(float(np.abs(res).mean() * 1000), 1),
        'onset_beats': [float(x) for x in n],
    }, indent=2))

if __name__ == '__main__':
    main()
