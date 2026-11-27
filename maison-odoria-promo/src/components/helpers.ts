// Deterministic helpers — no Math.random / Date.now anywhere in the film (skill rule 9).
import { Easing, interpolate } from 'remotion';

export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** clamped interpolate shorthand */
export const seg = (frame: number, input: number[], output: number[], easing?: (t: number) => number) =>
  interpolate(frame, input, output, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export const E = {
  outCubic: Easing.bezier(0.33, 1, 0.68, 1),
  inOutCubic: Easing.bezier(0.65, 0, 0.35, 1),
  inQuad: Easing.in(Easing.quad),
  push: Easing.bezier(0.35, 0, 0.2, 1), // spotlight-hero-card PUSH_EASE
  pop: Easing.bezier(0.2, 1.25, 0.3, 1), // spotlight-hero-card POP_EASE (overshoot)
  reseat: Easing.bezier(0.4, 0, 0.3, 1.05), // spotlight-hero-card RESEAT_EASE
  rail: Easing.bezier(0.35, 0, 0.25, 1), // depth-layer-moves multiplane drive
  silk: Easing.bezier(0.3, 0, 0.2, 1),
};
