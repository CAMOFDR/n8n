import React from "react";
import { random, useCurrentFrame } from "remotion";

/** Grayscale cut-out Saturn-V style rocket (original drawing) */
export const Rocket: React.FC<{ height: number; flame?: boolean }> = ({ height, flame = true }) => {
  const frame = useCurrentFrame();
  const flick = 1 + Math.sin(frame * 1.7) * 0.08 + Math.sin(frame * 0.9) * 0.05;
  return (
    <svg width={height * 0.22} height={height} viewBox="0 0 110 520" style={{ overflow: "visible", filter: "drop-shadow(5px 8px 0 rgba(0,0,0,0.3))" }}>
      <defs>
        <linearGradient id="body" x1="0" x2="1">
          <stop offset="0" stopColor="#9a9894" />
          <stop offset="0.35" stopColor="#f4f2ee" />
          <stop offset="0.7" stopColor="#d8d5cf" />
          <stop offset="1" stopColor="#6e6b67" />
        </linearGradient>
        <linearGradient id="dark" x1="0" x2="1">
          <stop offset="0" stopColor="#0d0d0d" />
          <stop offset="0.4" stopColor="#3a3a3a" />
          <stop offset="1" stopColor="#0d0d0d" />
        </linearGradient>
        <radialGradient id="flame" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.4" stopColor="#ffd56b" />
          <stop offset="1" stopColor="#ff7a2e" stopOpacity="0" />
        </radialGradient>
      </defs>
      {flame && (
        <g transform={`translate(55 470) scale(1 ${flick})`}>
          <path d="M-26 0 Q0 150 26 0 Z" fill="url(#flame)" />
          <path d="M-12 0 Q0 80 12 0 Z" fill="#fffef5" />
        </g>
      )}
      {/* escape tower */}
      <line x1="55" y1="0" x2="55" y2="38" stroke="#222" strokeWidth="3" />
      <path d="M48 38 L62 38 L58 22 L52 22 Z" fill="#222" />
      {/* command module */}
      <path d="M40 62 L55 38 L70 62 Z" fill="url(#body)" />
      <rect x="38" y="62" width="34" height="38" fill="url(#body)" />
      <rect x="38" y="78" width="34" height="5" fill="url(#dark)" />
      <path d="M38 100 L30 128 L80 128 L72 100 Z" fill="url(#body)" />
      {/* third stage */}
      <rect x="30" y="128" width="50" height="78" fill="url(#body)" />
      <rect x="30" y="150" width="50" height="10" fill="url(#dark)" />
      <path d="M30 206 L22 230 L88 230 L80 206 Z" fill="url(#body)" />
      {/* second stage */}
      <rect x="22" y="230" width="66" height="96" fill="url(#body)" />
      <rect x="22" y="230" width="66" height="12" fill="url(#dark)" />
      <text x="55" y="300" fontSize="13" textAnchor="middle" fill="#222" fontFamily="sans-serif" fontWeight="bold" letterSpacing="2">
        USA
      </text>
      {/* first stage */}
      <rect x="22" y="326" width="66" height="134" fill="url(#body)" />
      <rect x="22" y="326" width="66" height="14" fill="url(#dark)" />
      <rect x="22" y="360" width="16" height="40" fill="url(#dark)" />
      <rect x="72" y="360" width="16" height="40" fill="url(#dark)" />
      <rect x="22" y="420" width="66" height="10" fill="url(#dark)" />
      {/* fins */}
      <path d="M22 420 L4 470 L22 462 Z" fill="#1a1a1a" />
      <path d="M88 420 L106 470 L88 462 Z" fill="#1a1a1a" />
      <rect x="28" y="460" width="54" height="12" fill="#2b2b2b" />
    </svg>
  );
};

/** puffy grayscale smoke cloud at a launch base */
export const Smoke: React.FC<{ progress: number; width: number; seed?: string }> = ({ progress, width, seed = "s" }) => {
  const frame = useCurrentFrame();
  const n = 26;
  return (
    <svg width={width} height={width * 0.6} viewBox="0 0 200 120" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`puff-${seed}`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#cfcbc4" />
          <stop offset="1" stopColor="#6f6b66" />
        </radialGradient>
        <filter id={`rough-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="6" />
        </filter>
      </defs>
      <g filter={`url(#rough-${seed})`}>
        {new Array(n).fill(0).map((_, i) => {
          const r0 = random(`${seed}r${i}`);
          const side = random(`${seed}x${i}`) - 0.5;
          const x = 100 + side * 200 * progress;
          const y = 70 + random(`${seed}y${i}`) * 40 - Math.abs(side) * 30 * progress + Math.sin(frame / 12 + i) * 1.5;
          const r = (12 + r0 * 20) * Math.min(1, progress * 1.3) * (1 - Math.abs(side) * 0.6);
          return <circle key={i} cx={x} cy={y} r={Math.max(0, r)} fill={`url(#puff-${seed})`} stroke="#555" strokeWidth={0.6} />;
        })}
      </g>
    </svg>
  );
};
