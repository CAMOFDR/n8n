// PageCam2D — 2.5D page camera (copied from video-shotcraft demos/_fixtures/PageCam2D,
// adapted to a vertical 1080×1920 viewport and to a JSX "page" instead of a screenshot).
// (cx, cy) = page-space point pinned to the viewport centre, zoom = magnification,
// rotX/rotY/rotZ/persp = oblique camera. Same coordinate maths as the template PageCam.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

export type CamKey2D = {
  frame: number;
  cx: number;
  cy: number;
  zoom: number;
  rotX?: number;
  rotY?: number; // + = right edge recedes (camera on the left)
  rotZ?: number;
  persp?: number;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const PageCam2D: React.FC<{
  pageW: number;
  pageH: number;
  keys: CamKey2D[];
  children?: React.ReactNode;
  bg?: string;
  viewW?: number;
  viewH?: number;
  ease?: (t: number) => number;
}> = ({ pageW, pageH, keys, children, bg = '#0D0D0D', viewW = 1080, viewH = 1920, ease = Easing.bezier(0.33, 0, 0.15, 1) }) => {
  const frame = useCurrentFrame();
  let a = keys[0];
  let b = keys[keys.length - 1];
  if (frame <= keys[0].frame) b = keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    if (frame >= keys[i].frame && frame <= keys[i + 1].frame) {
      a = keys[i];
      b = keys[i + 1];
      break;
    }
  }
  const t = a.frame === b.frame ? 1 : interpolate(frame, [a.frame, b.frame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const cx = lerp(a.cx, b.cx, t);
  const cy = lerp(a.cy, b.cy, t);
  const zoom = lerp(a.zoom, b.zoom, t);
  const rotX = lerp(a.rotX ?? 0, b.rotX ?? 0, t);
  const rotY = lerp(a.rotY ?? 0, b.rotY ?? 0, t);
  const rotZ = lerp(a.rotZ ?? 0, b.rotZ ?? 0, t);
  const persp = lerp(a.persp ?? 1400, b.persp ?? 1400, t);
  const vx = viewW / 2;
  const vy = viewH / 2;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: bg }}>
      <div style={{ position: 'absolute', inset: 0, perspective: `${persp * zoom}px`, perspectiveOrigin: `${vx}px ${vy}px` }}>
        <div
          style={{
            position: 'absolute',
            width: pageW,
            height: pageH,
            zoom,
            transform: `translate(${vx / zoom - cx}px, ${vy / zoom - cy}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
            transformOrigin: `${cx}px ${cy}px`,
            transformStyle: 'preserve-3d',
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};
