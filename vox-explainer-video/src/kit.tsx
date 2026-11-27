import React from "react";
import { random, spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { continueRender, delayRender } from "remotion";
import "./fonts/fonts.css";

export const anton = "Anton";
export const lalezar = "Lalezar";
export const amiri = "Amiri";
export const elite = "Special Elite";
export const cairo = "Cairo";

// make sure every face is loaded before frames are captured
const fontHandle = delayRender("fonts");
Promise.all(
  ["400 20px Anton", "400 20px Lalezar", "400 20px Amiri", "700 20px Amiri", "400 20px 'Special Elite'", "600 20px Cairo", "900 20px Cairo"].flatMap((f) => [
    document.fonts.load(f, "أبج"),
    document.fonts.load(f, "ABC"),
  ]),
).then(() => continueRender(fontHandle));

export const C = {
  red: "#c9483c",
  redDark: "#a83a30",
  paper: "#efe5cf",
  paperDark: "#dccdab",
  ink: "#141210",
  cream: "#f3ead6",
  grey: "#8d8a85",
};

/** spring 0→1 starting at delay (frames) */
export const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 140, mass: 0.8 } });
};

export const ease = (frame: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(frame, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });

/** jagged torn-edge polygon */
export const tornClip = (seed: string, amp = 1.6, steps = 28) => {
  const pts: string[] = [];
  const j = (i: number, s: string) => (random(`${seed}-${s}-${i}`) * amp).toFixed(2);
  for (let i = 0; i <= steps; i++) pts.push(`${(i / steps) * 100}% ${j(i, "t")}%`);
  for (let i = 0; i <= steps / 3; i++) pts.push(`${100 - +j(i, "r") * 0.6}% ${(i / (steps / 3)) * 100}%`);
  for (let i = steps; i >= 0; i--) pts.push(`${(i / steps) * 100}% ${100 - +j(i, "b")}%`);
  for (let i = steps / 3; i >= 0; i--) pts.push(`${+j(i, "l") * 0.6}% ${(i / (steps / 3)) * 100}%`);
  return `polygon(${pts.join(",")})`;
};

export const Paper: React.FC<{
  seed: string;
  color?: string;
  style?: React.CSSProperties;
  amp?: number;
  children?: React.ReactNode;
}> = ({ seed, color = C.paper, style, amp, children }) => (
  <div style={{ filter: "drop-shadow(6px 10px 0 rgba(0,0,0,0.28))", ...style }}>
    <div
      style={{
        clipPath: tornClip(seed, amp),
        background: color,
        backgroundImage:
          "radial-gradient(circle at 20% 30%, rgba(120,90,40,0.12), transparent 60%), radial-gradient(circle at 80% 70%, rgba(120,90,40,0.15), transparent 55%)",
        position: "relative",
        width: "100%",
        height: "100%",
      }}
    >
      <Grain opacity={0.35} />
      {children}
    </div>
  </div>
);

export const Grain: React.FC<{ opacity?: number; id?: string }> = ({ opacity = 0.25, id = "g" }) => {
  const frame = useCurrentFrame();
  const fid = `${id}-${Math.floor(frame / 3) % 4}`;
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, mixBlendMode: "multiply", pointerEvents: "none" }}>
      <filter id={fid}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame / 3) % 4} />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.7 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${fid})`} />
    </svg>
  );
};

export const RedBackground: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: C.red }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at center, rgba(255,140,110,0.18), rgba(60,0,0,0.35) 100%)",
      }}
    />
    <Grain opacity={0.45} id="bg" />
  </div>
);

export const Triangle: React.FC<{ size: number; style?: React.CSSProperties; color?: string }> = ({ size, style, color = C.ink }) => (
  <svg width={size} height={size * 0.87} viewBox="0 0 100 87" style={{ position: "absolute", ...style }}>
    <polygon points="50,0 100,87 0,87" fill={color} />
  </svg>
);

export const Zigzag: React.FC<{ width: number; progress: number; style?: React.CSSProperties; color?: string }> = ({ width, progress, style, color = C.ink }) => {
  const n = 7;
  const seg = width / n;
  let d = `M0 30`;
  for (let i = 0; i < n; i++) d += ` L${seg * i + seg / 2} 4 L${seg * (i + 1)} 30`;
  const len = width * 1.6;
  return (
    <svg width={width} height={36} style={{ position: "absolute", overflow: "visible", ...style }}>
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="miter" strokeDasharray={len} strokeDashoffset={len * (1 - progress)} />
    </svg>
  );
};

export const Halftone: React.FC<{ w: number; h: number; style?: React.CSSProperties; color?: string; id: string }> = ({ w, h, style, color = C.ink, id }) => (
  <svg width={w} height={h} style={{ position: "absolute", ...style }}>
    <defs>
      <pattern id={`ht-${id}`} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="4.2" fill={color} />
      </pattern>
      <linearGradient id={`htg-${id}`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="white" stopOpacity="1" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </linearGradient>
      <mask id={`htm-${id}`}>
        <rect width={w} height={h} fill={`url(#htg-${id})`} />
      </mask>
    </defs>
    <rect width={w} height={h} fill={`url(#ht-${id})`} mask={`url(#htm-${id})`} />
  </svg>
);

/** black tape label with typewriter text */
export const Tape: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; font?: string; size?: number }> = ({ children, style, font = cairo, size = 30 }) => (
  <div
    style={{
      position: "absolute",
      background: C.ink,
      color: C.cream,
      fontFamily: font,
      fontWeight: 600,
      fontSize: size,
      padding: "8px 26px",
      letterSpacing: 1,
      boxShadow: "4px 6px 0 rgba(0,0,0,0.25)",
      direction: "rtl",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const toArabicDigits = (s: string | number) =>
  String(s).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

/** Subtitle strip at the bottom */
export const Subtitle: React.FC<{ text: string; start: number; end: number }> = ({ text, start, end }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [start, start + 8, end - 8, end], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", bottom: 52, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div
        style={{
          background: "rgba(20,18,16,0.88)",
          color: C.cream,
          fontFamily: cairo,
          fontWeight: 600,
          fontSize: 40,
          padding: "10px 34px",
          direction: "rtl",
          transform: `translateY(${(1 - o) * 14}px)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
