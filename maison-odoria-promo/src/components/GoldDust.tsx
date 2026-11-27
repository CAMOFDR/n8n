// Seeded floating gold dust. Deterministic (mulberry32), drifts slowly upward.
// Used sparingly: ambient layer (sharp, tiny) or foreground bokeh layer (blurred, large).
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { mulberry32 } from './helpers';

export const GoldDust: React.FC<{
  seed: number;
  count: number;
  width?: number;
  height?: number;
  size?: [number, number];
  opacity?: number;
  blur?: number;
  drift?: number; // px per frame upward
  color?: string;
}> = ({ seed, count, width = 1080, height = 1920, size = [2, 5], opacity = 0.7, blur = 0, drift = 0.35, color = '#F1D98A' }) => {
  const frame = useCurrentFrame();
  const motes = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      x: r() * width,
      y: r() * height,
      s: size[0] + r() * (size[1] - size[0]),
      a: 0.35 + r() * 0.65,
      ph: r() * Math.PI * 2,
      sp: 0.6 + r() * 0.8,
    }));
  }, [seed, count, width, height, size]);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', filter: blur ? `blur(${blur}px)` : undefined }}>
      {motes.map((m, i) => {
        const y = (((m.y - frame * drift * m.sp) % height) + height) % height;
        const x = m.x + Math.sin(frame / 40 + m.ph) * 8;
        const tw = 0.65 + 0.35 * Math.sin(frame / 18 + m.ph * 3);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x, top: y, width: m.s, height: m.s, borderRadius: '50%',
              background: color, opacity: opacity * m.a * tw,
              boxShadow: `0 0 ${m.s * 2.5}px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};
