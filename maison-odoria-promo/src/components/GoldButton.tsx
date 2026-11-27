// Gold CTA pill. Pure presentational — position/scale/glow are driven by the shot.
import React from 'react';
import { C, F } from '../theme';

export const GoldButton: React.FC<{ label: string; labelLatin: string; scale?: number; glow?: number; sheen?: number }> = ({
  label, labelLatin, scale = 1, glow = 0.3, sheen = -1,
}) => {
  const w = 620 * scale;
  const h = 150 * scale;
  return (
    <div
      style={{
        width: w, height: h, borderRadius: h / 2, position: 'relative', overflow: 'hidden',
        background: `linear-gradient(180deg, ${C.goldLight} 0%, ${C.gold} 46%, ${C.goldSoft} 100%)`,
        boxShadow: `0 0 ${24 + 70 * glow}px rgba(212,175,55,${0.18 + 0.4 * glow}), inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -2px 0 rgba(0,0,0,0.18)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 * scale,
      }}
    >
      <span style={{ fontFamily: F.arabic, fontWeight: 700, fontSize: 60 * scale, color: C.charcoal, lineHeight: 1, transform: `translateY(${4 * scale}px)` }}>{label}</span>
      <span style={{ width: 2 * scale, height: 46 * scale, background: 'rgba(13,13,13,0.35)' }} />
      <span style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 30 * scale, letterSpacing: '0.24em', color: C.charcoal }}>{labelLatin}</span>
      {/* single sheen pass (Q4: once, clipped to the pill) */}
      {sheen >= 0 && sheen <= 1 ? (
        <div
          style={{
            position: 'absolute', top: 0, bottom: 0, width: w * 0.28, left: -w * 0.3 + sheen * w * 1.6,
            background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.65), transparent)', transform: 'skewX(-18deg)',
          }}
        />
      ) : null}
    </div>
  );
};
