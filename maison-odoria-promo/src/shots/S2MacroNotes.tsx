// S2 · Macro / Detail Focus — shot card: depth-layer-moves · multiplane parallax rail
// (video-shotcraft, camera/). Adapted from demos/camera/depth-layer-moves/MultiplaneReal.tsx:
//  · same 3-layer speed gradient 0.35 / 0.7 / 1.4 driven by ONE drive curve
//    (bezier 0.35,0,0.25,1); depth anchors kept: background blur 2px + saturate 0.92 +
//    opacity 0.85, foreground blur 3px, main reading layer (the two macro tiles) sharp.
//  · content: oud & white-musk macro tiles travel past; a very slow in-tile push (1.08→1.0)
//    gives the "macro lens" feel without adding a second camera move.
//  · beat pins: label reveals on beat 10 (oud) and 12.5 (musk) — element layer only (R4).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { GoldDust } from '../components/GoldDust';
import { E, seg } from '../components/helpers';
import { C, F, T } from '../theme';
import { ASSETS, BRAND } from '../config/brand';
import { CUES, localBeat, shotDur } from '../timeline';

export const MACRO_DEFAULTS = {
  header: 'NOTES · المكوّنات',
  oudImage: ASSETS.oud as string,
  muskImage: ASSETS.musk as string,
  bottle: ASSETS.bottle as string,
};

const DUR = shotDur('macro'); // 98
const DRIVE = 1300;
const TILE = { w: 760, h: 950, left: 160, top: 330 };
const SPACING = DRIVE * 0.7; // tile 2 lands exactly where tile 1 started

const Label: React.FC<{ ar: string; latin: string; desc: string; p: number }> = ({ ar, latin, desc, p }) => (
  <div style={{ position: 'absolute', top: TILE.h + 46, left: 0, width: TILE.w, direction: 'rtl', textAlign: 'right' }}>
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 8}px)` }}>
      <div style={{ fontFamily: F.arabic, fontWeight: 700, fontSize: 104, color: C.ivory, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{ar}</div>
      <div style={{ fontFamily: F.sans, fontSize: T.label, letterSpacing: T.trackingLabel, color: C.gold, direction: 'ltr', textAlign: 'right', whiteSpace: 'nowrap', marginTop: 6 }}>{latin}</div>
      <div style={{ width: `${p * 180}px`, height: 2, background: C.gold, margin: '14px 0 18px auto' }} />
      <div style={{ fontFamily: F.arabic, fontSize: 58, color: C.ivoryDim, lineHeight: 1.35 }}>{desc}</div>
    </div>
  </div>
);

export const S2MacroNotes: React.FC<Partial<typeof MACRO_DEFAULTS>> = (props) => {
  const p = { ...MACRO_DEFAULTS, ...props };
  const frame = useCurrentFrame();
  const drive = seg(frame, [4, DUR - 8], [0, DRIVE], E.rail);
  const fadeIn = seg(frame, [0, 6], [0, 1]);
  const oud = BRAND.notes[0];
  const musk = BRAND.notes[1];
  const tOud = localBeat('macro', CUES.macroOudLabel);
  const tMusk = localBeat('macro', CUES.macroMuskLabel);
  const pOud = seg(frame, [tOud, tOud + 18], [0, 1], E.outCubic);
  const pMusk = seg(frame, [tMusk, tMusk + 18], [0, 1], E.outCubic);
  const macroPush = seg(frame, [0, DUR], [1.08, 1.0]);

  const tile = (img: string, left: number, label: React.ReactNode) => (
    <div style={{ position: 'absolute', left, top: TILE.top, width: TILE.w, height: TILE.h }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.65)' }}>
        <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${macroPush})` }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 60%, rgba(13,13,13,0.55))' }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, boxShadow: `inset 0 0 0 1.5px rgba(212,175,55,0.45)` }} />
      {label}
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: C.charcoal, overflow: 'hidden', opacity: fadeIn }}>
      {/* background 0.35× — the bottle, huge and out of focus: environment, not content */}
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-drive * 0.35}px) scale(1.05)`, filter: 'blur(2px) saturate(0.92)', opacity: 0.85 }}>
        <div style={{ position: 'absolute', left: -200, top: -100, width: 2600, height: 2200, background: `radial-gradient(40% 45% at 35% 50%, #2a2217 0%, ${C.charcoal} 70%)` }} />
        <Img src={staticFile(p.bottle)} style={{ position: 'absolute', left: 380, top: -260, width: 1500, opacity: 0.2, filter: 'blur(22px)' }} />
      </div>

      {/* mid 0.7× — the reading layer: two sharp macro tiles + labels */}
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-drive * 0.7}px)` }}>
        {tile(p.oudImage, TILE.left, <Label ar={oud.ar} latin={oud.latin} desc={oud.desc} p={pOud} />)}
        {tile(p.muskImage, TILE.left + SPACING, <Label ar={musk.ar} latin={musk.latin} desc={musk.desc} p={pMusk} />)}
      </div>

      {/* foreground 1.4× — out-of-focus gold bokeh sweeping past the lens */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080 + DRIVE * 1.4, height: 1920, transform: `translateX(${-drive * 1.4}px)`, filter: 'blur(3px)' }}>
        <GoldDust seed={29} count={18} width={1080 + DRIVE * 1.4} size={[10, 34]} opacity={0.32} drift={0.15} />
      </div>

      {/* fixed header (screen space) */}
      <div style={{ position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', fontFamily: `${F.sans}, ${F.arabic}`, fontSize: T.label, letterSpacing: T.trackingLabel, color: C.ivoryDim, opacity: seg(frame, [4, 16], [0, 1]) }}>
        {p.header}
      </div>
    </AbsoluteFill>
  );
};
