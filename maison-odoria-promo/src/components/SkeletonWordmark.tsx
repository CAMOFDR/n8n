// Skeleton-glyph wordmark (from video-shotcraft letterspace-materialize v3).
// Single-line glyphs in a 78×64 box, square-ish & wide (aspect ≈1.07–1.15), thin strokes,
// wide tracking. ALL glyphs share one progress → start together, finish together (the card's
// two hard rules: continuous strokes, zero per-letter stagger). Add glyphs to GLYPHS as needed.
import React from 'react';

export const GLYPHS: Record<string, string> = {
  // from the demo glyph library
  S: 'M 62 13 C 51 4, 18 3, 15 15 C 12 26, 29 29, 39 31 C 50 33, 66 37, 63 48 C 60 59, 21 61, 11 50',
  U: 'M 12 5 L 12 40 C 12 59, 66 59, 66 40 L 66 5',
  P: 'M 12 59 L 12 5 L 44 5 C 64 5, 64 32, 44 32 L 12 32',
  E: 'M 62 5 L 12 5 L 12 59 L 62 59 M 12 31 L 56 31',
  R: 'M 12 59 L 12 5 L 44 5 C 64 5, 64 31, 44 31 L 12 31 M 42 31 L 64 59',
  H: 'M 12 5 L 12 59 M 66 5 L 66 59 M 12 31 L 66 31',
  M: 'M 8 59 L 8 6 L 39 38 L 70 6 L 70 59',
  A: 'M 7 59 L 39 5 L 71 59 M 17 41 L 61 41',
  N: 'M 12 59 L 12 5 L 66 59 L 66 5',
  // added for MAISON ODORIA (same box, same stroke logic)
  I: 'M 39 5 L 39 59',
  O: 'M 39 5 C 62 5, 72 18, 72 32 C 72 46, 62 59, 39 59 C 16 59, 6 46, 6 32 C 6 18, 16 5, 39 5',
  D: 'M 12 59 L 12 5 L 34 5 C 60 5, 70 18, 70 32 C 70 46, 60 59, 34 59 L 12 59',
};

export const SkeletonWordmark: React.FC<{
  lines: readonly string[];
  progress: number; // eased 0→1, shared by every glyph
  glow: number; // 0→1 completion glow
  scale?: number;
  gap?: number; // letter gap in px (unscaled) — demo uses 34 (≈0.6em tracking)
  lineGap?: number;
  stroke?: string;
  strokeWidth?: number;
  glowColor?: string;
}> = ({ lines, progress, glow, scale = 1, gap = 34, lineGap = 64, stroke = '#D4AF37', strokeWidth = 5, glowColor = '241,217,138' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: lineGap * scale }}>
    {lines.map((word, wi) => (
      <div key={wi} style={{ display: 'flex', gap: gap * scale, alignItems: 'center' }}>
        {word.split('').map((ch, li) => (
          <svg key={li} width={78 * scale} height={64 * scale} viewBox="0 0 78 64" style={{ overflow: 'visible', display: 'block' }}>
            {progress > 0 && GLYPHS[ch] ? (
              <path
                d={GLYPHS[ch]}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - progress}
                style={{ filter: `drop-shadow(0 0 ${6 + glow * 10}px rgba(${glowColor},${0.3 + glow * 0.4}))` }}
              />
            ) : null}
          </svg>
        ))}
      </div>
    ))}
  </div>
);
