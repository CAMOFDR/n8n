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
    args = ap.parse_args()

    y, sr = librosa.load(args.audio, sr=22050, mono=True)
    duration = librosa.get_duration(y=y, sr=sr)
    hop = 512

    onset_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr, hop_length=hop)
    tempo = float(np.atleast_1d(tempo)[0])
    beat_times = librosa.frames_to_time(beat_frames, sr=sr, hop_length=hop)

    # downbeats: pick the 4-beat phase with the highest summed onset strength
    downbeats = []
    if len(beat_frames) >= 4:
        strengths = onset_env[np.clip(beat_frames, 0, len(onset_env) - 1)]
        phase = int(np.argmax([strengths[p::4].sum() for p in range(4)]))
        downbeats = beat_times[phase::4]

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
