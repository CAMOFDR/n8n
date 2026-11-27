// S4 · CTA End Card — shot card: ui-strip-away-outro (video-shotcraft, outro/).
// Adapted from demos/outro/ui-strip-away-outro/UiStripAwayOutro.tsx:
//  · kept: terminal-semantics tap ("ORDER NOW") → press spring(damping 12, stiffness 220) →
//    semantic layers evaporate OUTSIDE→IN, 4f stagger, 14f each, ease-in (accelerating exit),
//    50–140px displacement in different outward directions → the button (z-top) migrates
//    18f inOutCubic toward centre, ×1.3, glow grows → lockup springs in (damping 14,
//    stiffness 90, 86%→100%) and HOLDS ≥1 s (R1). Tap indicator leaves within 10f.
//  · adapted for a CTA: the button is the destination, so it does NOT fade out; the bottle is
//    the "centre" layer and stays — the strip removes only peripheral info (header, chips,
//    tagline, name), leaving bottle + gold button + wordmark + url. Button in brand gold (the
//    card's note: highlight colour, never a weak placeholder white).
//  · beat pins: button pops on beat 21.5, tap on beat 22.5, lockup on beat 24.
import React from 'react';
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GoldButton } from '../components/GoldButton';
import { GoldDust } from '../components/GoldDust';
import { E, seg } from '../components/helpers';
import { C, F, T } from '../theme';
import { ASSETS, BRAND } from '../config/brand';
import { CUES, localBeat } from '../timeline';

export const CTA_DEFAULTS = {
  cta: BRAND.cta as string,
  ctaLatin: BRAND.ctaLatin as string,
  house: BRAND.house as string,
  url: BRAND.url as string,
  product: BRAND.product as string,
  productAr: BRAND.productAr as string,
  tagline: BRAND.tagline as string,
  bottle: ASSETS.bottle as string,
  monogram: ASSETS.monogram as string,
};

const BTN_IN = localBeat('cta', CUES.ctaButton); // 8
const TAP = localBeat('cta', CUES.ctaTap); // 24
const LOCKUP = localBeat('cta', CUES.ctaLockup); // 49
const STRIP = { header: TAP + 4, chips: TAP + 8, tagline: TAP + 12, name: TAP + 16, floor: TAP + 20 };
const STRIP_DUR = 14;
const MIGRATE = TAP + 20;

const strip = (frame: number, start: number, dx: number, dy: number): React.CSSProperties => {
  const p = seg(frame, [start, start + STRIP_DUR], [0, 1], E.inQuad);
  return { opacity: 1 - p, transform: `translate(${dx * p}px, ${dy * p}px)` };
};

export const S4CtaEndCard: React.FC<Partial<typeof CTA_DEFAULTS>> = (props) => {
  const p = { ...CTA_DEFAULTS, ...props };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = seg(frame, [0, 8], [0, 1], E.silk);
  const bottleIn = seg(frame, [0, 14], [0, 1], E.outCubic);

  // button: pop in → press pulse → migrate up & grow
  const pop = spring({ frame: frame - BTN_IN, fps, config: { damping: 12, stiffness: 160 } });
  const press = spring({ frame: frame - TAP, fps, config: { damping: 12, stiffness: 220 } });
  const pressScale = frame < TAP ? 1 : 1 - 0.12 * Math.sin(Math.min(1, press) * Math.PI);
  const mig = seg(frame, [MIGRATE, MIGRATE + 18], [0, 1], E.inOutCubic);
  const btnY = 1560 + (1210 - 1560) * mig;
  const btnScale = (0.6 + 0.4 * pop) * (1 + 0.3 * mig);
  const sheen = seg(frame, [MIGRATE + 10, MIGRATE + 28], [0, 1], E.silk);

  // tap indicator (finger): soft dot approaches, ring expands, gone within 10f of the tap
  const dotOp = seg(frame, [TAP - 8, TAP - 2, TAP + 2, TAP + 8], [0, 0.55, 0.55, 0]);
  const ring = seg(frame, [TAP, TAP + 14], [0, 1], E.outCubic);

  const lock = spring({ frame: frame - LOCKUP, fps, config: { damping: 14, stiffness: 90 } });

  return (
    <AbsoluteFill style={{ backgroundColor: C.charcoal, overflow: 'hidden', opacity: fadeIn }}>
      {/* floor glow / plinth light (last peripheral layer to leave) */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 860, height: 500, ...strip(frame, STRIP.floor, 0, 90) }}>
        <div style={{ position: 'absolute', left: 140, right: 140, top: 160, height: 160, background: 'radial-gradient(50% 50% at 50% 50%, rgba(212,175,55,0.22), transparent 70%)', filter: 'blur(10px)' }} />
      </div>
      <AbsoluteFill style={{ background: 'radial-gradient(55% 35% at 50% 34%, rgba(241,217,138,0.08), transparent 70%)' }} />
      <GoldDust seed={53} count={22} size={[1.5, 3.5]} opacity={0.4} drift={0.3} />

      {/* header: monogram + house (outermost → first to evaporate, up) */}
      <div style={{ position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...strip(frame, STRIP.header, 0, -120) }}>
        <Img src={staticFile(p.monogram)} style={{ width: 110, height: 110 }} />
        <div style={{ fontFamily: F.sans, fontSize: T.micro, letterSpacing: T.trackingWide, color: C.ivoryDim, paddingLeft: '0.42em' }}>{p.house}</div>
      </div>

      {/* bottle — the centre; never strips */}
      <div style={{ position: 'absolute', left: 540 - 230, top: 300, width: 460, height: 767, opacity: bottleIn, transform: `translateY(${(1 - bottleIn) * 30}px)` }}>
        <Img src={staticFile(p.bottle)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>

      {/* product name (inner ring — strips late, down) */}
      <div style={{ position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', ...strip(frame, STRIP.name, 0, 70) }}>
        <div style={{ fontFamily: F.arabic, fontSize: 84, color: C.gold, lineHeight: 1.2 }}>{p.productAr}</div>
        <div style={{ fontFamily: F.serif, fontSize: 48, letterSpacing: T.trackingWide, color: C.ivory, paddingLeft: '0.42em' }}>{p.product}</div>
      </div>

      {/* note chips (strip sideways in opposite directions) */}
      <div style={{ position: 'absolute', top: 1300, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28 }}>
        {BRAND.notes.map((n, i) => (
          <div key={n.id} style={{ padding: '14px 34px', borderRadius: 60, border: `1.5px solid rgba(212,175,55,0.6)`, display: 'flex', gap: 16, alignItems: 'center', ...strip(frame, STRIP.chips + i * 2, i === 0 ? 140 : -140, 30) }}>
            <span style={{ fontFamily: F.arabic, fontSize: 46, color: C.ivory }}>{n.ar}</span>
            <span style={{ fontFamily: F.sans, fontSize: 26, letterSpacing: '0.2em', color: C.gold }}>{n.latin}</span>
          </div>
        ))}
      </div>

      {/* tagline */}
      <div style={{ position: 'absolute', top: 1420, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontSize: 34, letterSpacing: T.trackingLabel, color: C.ivoryDim, ...strip(frame, STRIP.tagline, -60, 80) }}>
        {p.tagline}
      </div>

      {/* ORDER NOW — top z-layer, never overlapped by a stripping layer */}
      {frame >= BTN_IN ? (
        <div style={{ position: 'absolute', left: 540, top: btnY, zIndex: 30, opacity: Math.min(1, pop * 1.4), transform: `translate(-50%, -50%) scale(${pressScale})` }}>
          <GoldButton label={p.cta} labelLatin={p.ctaLatin} scale={btnScale} glow={0.3 + 0.7 * mig} sheen={frame >= MIGRATE + 10 && frame <= MIGRATE + 28 ? sheen : -1} />
        </div>
      ) : null}

      {/* tap indicator */}
      <div style={{ position: 'absolute', left: 540 + 120, top: 1560 + 10, zIndex: 40, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: '50%', background: 'rgba(248,245,240,0.85)', opacity: dotOp, filter: 'blur(1px)' }} />
        {ring > 0 && ring < 1 ? (
          <div style={{ position: 'absolute', width: 220, height: 220, marginLeft: -110, marginTop: -110, borderRadius: '50%', border: `3px solid ${C.goldLight}`, transform: `scale(${0.3 + 1.2 * ring})`, opacity: 0.8 * (1 - ring) }} />
        ) : null}
      </div>

      {/* lockup: wordmark + url */}
      {frame >= LOCKUP ? (
        <div style={{ position: 'absolute', top: 1420, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: lock, transform: `scale(${0.86 + 0.14 * lock})` }}>
          <div style={{ fontFamily: F.serif, fontWeight: 500, fontSize: 70, letterSpacing: T.trackingWide, color: C.ivory, paddingLeft: '0.42em' }}>{p.house}</div>
          <div style={{ width: 120, height: 1.5, background: C.gold, margin: '26px 0' }} />
          <div style={{ fontFamily: F.sans, fontSize: 40, letterSpacing: '0.12em', color: C.ivoryDim }}>{p.url}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
