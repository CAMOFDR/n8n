// Global finish: soft vignette + fine animated grain (seed changes every 2 frames, deterministic).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export const FilmFinish: React.FC<{ grain?: number; vignette?: number }> = ({ grain = 0.06, vignette = 0.55 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 97;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 48%, transparent 55%, rgba(0,0,0,${vignette}) 100%)` }} />
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: grain, mixBlendMode: 'screen' }}>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
