// S3 · Kinetic Typography — shot card: letterspace-materialize (video-shotcraft, opening/ · outro).
// Adapted from demos/opening/letterspace-materialize/LetterspaceMaterialize.tsx (v3):
//  · hard rules kept: every glyph starts on the SAME frame and finishes on the SAME frame
//    (pathLength-normalised dashoffset, zero stagger), strokes grow continuously (no mask
//    segments), wide square skeleton glyphs + ~0.6em tracking, easeInOut quad, completion glow
//    then a ≥30f still hold (R1).
//  · beat-locked: draw starts on beat 16 (local f17 ≈ card START 16) and lands on beat 19 —
//    49f, the card's ~50f window — exactly on the BGM accent hit + shimmer SFX.
//  · re-skinned: gold strokes on charcoal with a warm horizon glow instead of the dusk gradient;
//    two lines (MAISON / ODORIA) for the vertical frame. Product name follows on beat 19.5.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SkeletonWordmark } from '../components/SkeletonWordmark';
import { E, seg } from '../components/helpers';
import { C, F, T } from '../theme';
import { BRAND } from '../config/brand';
import { CUES, localBeat } from '../timeline';

export const TITLE_DEFAULTS = {
  line1: BRAND.houseLines[0] as string,
  line2: BRAND.houseLines[1] as string,
  product: BRAND.product as string,
  productAr: BRAND.productAr as string,
  stroke: C.gold as string,
};

const START = localBeat('title', CUES.titleDrawStart); // 17
const END = localBeat('title', CUES.titleDrawEnd); // 66
const PRODUCT = localBeat('title', CUES.titleProduct); // 74

export const S3KineticWordmark: React.FC<Partial<typeof TITLE_DEFAULTS>> = (props) => {
  const p = { ...TITLE_DEFAULTS, ...props };
  const frame = useCurrentFrame();

  const raw = seg(frame, [START, END], [0, 1]);
  const e = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2; // easeInOut (card)
  const doneGlow = seg(frame, [END, END + 8], [1, 0]);
  const glow = raw >= 1 ? doneGlow : raw > 0.7 ? (raw - 0.7) / 0.3 : 0;

  const bgIn = seg(frame, [0, 10], [0, 1]);
  const prod = seg(frame, [PRODUCT, PRODUCT + 14], [0, 1], E.outCubic);
  const prodAr = seg(frame, [PRODUCT + 3, PRODUCT + 17], [0, 1], E.outCubic);

  return (
    <AbsoluteFill style={{ backgroundColor: C.charcoal, alignItems: 'center', justifyContent: 'center' }}>
      {/* ambient: warm horizon band + soft top falloff (static — the wordmark is the only motion) */}
      <AbsoluteFill style={{ opacity: bgIn }}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, #0a0a09 0%, ${C.charcoal} 40%, #15120d 62%, ${C.charcoal} 100%)` }} />
        <div style={{ position: 'absolute', left: -100, right: -100, top: 1130, height: 260, background: 'linear-gradient(180deg, rgba(212,175,55,0) 0%, rgba(212,175,55,0.10) 50%, rgba(212,175,55,0) 100%)', filter: 'blur(30px)' }} />
        <div style={{ position: 'absolute', left: 240, top: 640, width: 600, height: 420, background: 'radial-gradient(ellipse at center, rgba(241,217,138,0.07) 0%, transparent 70%)', filter: 'blur(30px)' }} />
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <SkeletonWordmark lines={[p.line1, p.line2]} progress={e} glow={glow} scale={1.25} gap={34} lineGap={64} stroke={p.stroke} strokeWidth={4.6} />
      </div>

      {/* product name — follows half a beat after the wordmark crystallises */}
      <div style={{ position: 'absolute', top: 1150, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: 160 * prod, height: 1.5, background: C.gold, marginBottom: 46, opacity: prod }} />
        <div style={{ fontFamily: F.serif, fontWeight: 500, fontSize: T.subtitle, letterSpacing: T.trackingWide, color: C.ivory, opacity: prod, transform: `translateY(${(1 - prod) * 26}px)`, filter: `blur(${(1 - prod) * 8}px)`, paddingLeft: '0.42em' }}>
          {p.product}
        </div>
        <div style={{ fontFamily: F.arabic, fontSize: T.title, color: C.gold, marginTop: 18, opacity: prodAr, transform: `translateY(${(1 - prodAr) * 26}px)`, filter: `blur(${(1 - prodAr) * 8}px)` }}>
          {p.productAr}
        </div>
      </div>
    </AbsoluteFill>
  );
};
