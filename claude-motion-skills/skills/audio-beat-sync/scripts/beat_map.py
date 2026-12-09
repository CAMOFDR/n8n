#!/usr/bin/env python3
"""Build a timing map (beats, downbeats, onsets, energy, sections, pauses) from an audio file.

usage: python beat_map.py AUDIO [--fps 30] [--out beats.json]
"""
import argparse
import json

import librosa
import numpy as np


def pack(times, fps):
    times = [round(float(t), 4) for t in times]
    return {"seconds": times, "frames": [int(round(t * fps)) for t in times]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--out", default="beats.json")
    ap.add_argument("--free-tempo", action="store_true",
                    help="keep librosa's dynamic beat tracker (live/rubato music) instead of a constant grid")
    args = ap.parse_args()

    y, sr = librosa.load(args.audio, sr=22050, mono=True)
    duration = librosa.get_duration(y=y, sr=sr)
    hop = 512

    onset_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr, hop_length=hop)
    tempo = float(np.atleast_1d(tempo)[0])
    beat_times = librosa.frames_to_time(beat_frames, sr=sr, hop_length=hop)
    env_t = librosa.frames_to_time(np.arange(len(onset_env)), sr=sr, hop_length=hop)

    # Beats sit on the kick/bass, not the hi-hats: weight a low-band onset envelope heavily.
    low_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop, fmax=200, n_mels=32)
    n = min(len(low_env), len(onset_env))
    beat_env = onset_env[:n] / (onset_env.max() + 1e-9) + 2.0 * low_env[:n] / (low_env.max() + 1e-9)
    env_t = env_t[:n]

    def grid_score(times):
        return float(np.interp(times, env_t, beat_env).sum())

    if not args.free_tempo and tempo > 0:
        # Most edit music has a constant tempo: fit one grid (period + phase) to the whole
        # onset envelope. Fixes late starts and drift of the dynamic tracker.
        best = (-1.0, tempo, 0.0)
        for bpm in np.arange(tempo * 0.94, tempo * 1.06, 0.05):
            period = 60.0 / bpm
            for phase in np.arange(0, period, 0.005):
                s = grid_score(np.arange(phase, duration, period)) / (duration / period)
                if s > best[0]:
                    best = (s, bpm, phase)
        _, bpm, phase = best
        period = 60.0 / bpm
        grid = np.arange(phase, duration, period)
        # keep only beats inside the audible part
        rms_full = librosa.feature.rms(y=y, hop_length=hop)[0]
        loud = np.interp(grid, env_t[: len(rms_full)], rms_full) > 0.02 * rms_full.max()
        beat_times, tempo = grid[loud], float(bpm)

    # downbeats: pick the 4-beat phase with the highest summed onset strength
    downbeats = []
    if len(beat_times) >= 4:
        # bar starts = heaviest kick/bass: peak linear low-band (<150 Hz) amplitude near each beat
        S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
        low_amp = S[librosa.fft_frequencies(sr=sr, n_fft=2048) < 150].sum(axis=0)
        amp_t = librosa.frames_to_time(np.arange(len(low_amp)), sr=sr, hop_length=hop)
        strengths = np.array([low_amp[(amp_t >= b - 0.03) & (amp_t <= b + 0.12)].max(initial=0.0)
                              for b in beat_times])
        phase = int(np.argmax([strengths[p::4].mean() for p in range(4)]))
        per = 60.0 / tempo
        idx = np.round((beat_times - beat_times[phase]) / per).astype(int)
        downbeats = beat_times[idx % 4 == 0]  # by time, robust to gaps in beat_times
        # include bar starts before the first detected one, if audible
        first = downbeats[0] - 4 * (60.0 / tempo)
        while first >= -0.05:
            downbeats = np.insert(downbeats, 0, max(first, 0.0))
            first -= 4 * (60.0 / tempo)

    onset_frames = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr, hop_length=hop)
    onset_times = librosa.frames_to_time(onset_frames, sr=sr, hop_length=hop)
    strong = []
    if len(onset_frames):
        vals = onset_env[onset_frames]
        strong = onset_times[vals >= np.percentile(vals, 85)]

    # energy per video frame (0..1)
    rms = librosa.feature.rms(y=y, hop_length=hop)[0]
    rms_t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
    n_video = int(np.ceil(duration * args.fps))
    vid_t = np.arange(n_video) / args.fps
    energy = np.interp(vid_t, rms_t, rms)
    if energy.max() > 0:
        energy = energy / energy.max()

    # rough sections via agglomerative segmentation on chroma
    sections = []
    try:
        chroma = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=hop)
        k = int(np.clip(duration // 20, 2, 8))
        bounds = librosa.segment.agglomerative(chroma, k)
        sections = librosa.frames_to_time(bounds, sr=sr, hop_length=hop)
    except Exception:
        pass

    # pauses (for voice-over): non-silent intervals -> gaps between them
    intervals = librosa.effects.split(y, top_db=35, hop_length=hop)
    pauses = []
    for (a_end, b_start) in zip(intervals[:-1, 1], intervals[1:, 0]):
        gap = (b_start - a_end) / sr
        if gap >= 0.35:
            pauses.append({"start": round(a_end / sr, 3), "end": round(b_start / sr, 3)})

    out = {
        "audio": args.audio,
        "fps": args.fps,
        "duration": round(duration, 3),
        "tempo": round(tempo, 2),
        "beats": pack(beat_times, args.fps),
        "downbeats": pack(downbeats, args.fps),
        "onsets": pack(onset_times, args.fps),
        "strong_onsets": pack(strong, args.fps),
        "sections": pack(sections, args.fps),
        "pauses": pauses,
        "energy": [round(float(e), 3) for e in energy],
    }
    with open(args.out, "w") as f:
        json.dump(out, f)
    print(f"tempo {out['tempo']} BPM | {len(beat_times)} beats | {len(downbeats)} bars | "
          f"{len(onset_times)} onsets | {len(pauses)} pauses | -> {args.out}")


if __name__ == "__main__":
    main()
