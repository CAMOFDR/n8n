// S1 · Hero Reveal — shot card: spotlight-hero-card (video-shotcraft, opening/).
// Adapted from demos/opening/spotlight-hero-card/SpotlightHeroCard.tsx:
//  · same action arc & tuned values: roving spotlight with 4 waypoints → lock + 6% pulse →
//    16f oblique push (rotY 34° dominant, rotX 8°, rotZ 2°, persp 1200, focus 30px left) →
//    rise 10f with overshoot → hover sin-bob 4px / 40f → reseat 18f with 0.997 press →
//    camera locked dead-still ≥15f after touchdown (R1). Two perimeter beam laps (fast/bright,
//    then slow/weak) — the ONLY glow given to the hero (Q4).
//  · re-skinned: dark display "page" (charcoal / gold hairlines / ivory type) instead of a light
//    web page; vertical framing → zoom 0.92→1.72 instead of 0.78→2.6 so the bottle fills ~70%.
//  · beat-locked @110 BPM: lock = beat 2, rise = beat 3, touchdown = beat 8 (≈ the card's
//    own f32 / f48 / f130 — the card fits the grid almost exactly).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { PageCam2D, CamKey2D } from '../components/PageCam2D';
import { GoldDust } from '../components/GoldDust';
import { E, seg } from '../components/helpers';
import { C, F, T } from '../theme';
import { ASSETS, BRAND } from '../config/brand';
import { CUES, localBeat } from '../timeline';

export const HERO_DEFAULTS = {
  kicker: BRAND.house,
  sideNote: 'N° 01 — EAU DE PARFUM',
  bottle: ASSETS.bottle as string,
};

const PAGE_W = 1080;
const PAGE_H = 1920;
const CARD = { x: 300, y: 520, w: 480, h: 900 };
const MCX = CARD.x + CARD.w / 2; // 540
const MCY = CARD.y + CARD.h / 2; // 970
const RADIUS = 26;

// beat-pinned anchors (local frames of this shot)
const LOCK = localBeat('hero', CUES.heroLock); // 33  (card 32)
const RISE = localBeat('hero', CUES.heroRise); // 49  (card 48)
const LAND = localBeat('hero', CUES.heroReseat); // 131 (card 130)
const RISE_END = RISE + 10;
const RESEAT = LAND - 18;
const O = LOCK - 32; // offset to map the card's absolute frame numbers

const CAM_KEYS: CamKey2D[] = [
  { frame: 0, cx: 540, cy: 960, zoom: 0.92, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: LOCK, cx: 540, cy: 960, zoom: 0.92, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: RISE, cx: MCX - 30, cy: MCY, zoom: 1.72, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 },
  { frame: 400, cx: MCX - 30, cy: MCY, zoom: 1.72, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 },
];

export const S1HeroReveal: React.FC<Partial<typeof HERO_DEFAULTS>> = (props) => {
  const p = { ...HERO_DEFAULTS, ...props };
  const frame = useCurrentFrame();

  const macroIn = seg(frame, [0, 8], [0, 1], E.silk);

  // roving spotlight — screen-space %; waypoints over kicker → side note → plinth → lock on bottle
  const spotEase = E.silk;
  const k = [4, 8, 16, 22, 28, 48].map((f) => f + O);
  const spotX = seg(frame, k, [30, 30, 72, 38, 50, 48], spotEase);
  const spotY = seg(frame, k, [16, 16, 34, 74, 50.5, 50], spotEase);
  const spotOn = seg(frame, [2, 10], [0, 1]);
  const poolBase = seg(frame, [22 + O, LOCK, RISE], [620, 420, 360], spotEase);
  const poolPulse = seg(frame, [LOCK, LOCK + 4, LOCK + 9], [0, 0.06, 0]);
  const poolRx = poolBase * 0.82 * (1 + poolPulse);
  const poolRy = poolBase * 1.3 * (1 + poolPulse);
  const dark = seg(frame, [22 + O, LOCK, RISE], [0.22, 0.48, 0.6]);

  // action arc
  const rise = seg(frame, [RISE, RISE_END], [0, 1], E.pop);
  const reseat = seg(frame, [RESEAT, LAND], [0, 1], E.reseat);
  const lift = rise * (1 - reseat);
  const bob = Math.sin(((frame - RISE_END) / 40) * Math.PI * 2) * 4 * lift;
  const z = 110 * lift + bob;
  const landed = frame >= LAND;
  const press = seg(frame, [LAND - 4, LAND - 1, LAND], [1, 0.997, 1]);
  const shadow = `0 ${8 * lift}px ${10 + 12 * lift}px rgba(0,0,0,${0.5 * lift}), 0 ${46 * lift}px ${90 * lift}px rgba(0,0,0,${0.55 * lift})`;

  const slotVis = Math.min(1, rise * 2) * (1 - reseat);
  const landPulse = seg(frame, [LAND - 4, LAND, LAND + 4], [0, 1, 0]);
  const slotEdge = Math.min(1, 0.4 * (1 - reseat)) + landPulse * 0.6;

  // perimeter beam — lap1 fast & bright, lap2 slower & weaker, faint ring lingers
  const L1 = [RISE_END + 2, RISE_END + 16];
  const L2 = [RISE_END + 22, RISE_END + 42];
  const beam1Prog = seg(frame, L1, [0, 1]);
  const beam1On = frame >= L1[0] - 1 && frame <= L1[1] + 1;
  const beam2Prog = seg(frame, L2, [0, 1], E.silk);
  const beam2On = frame >= L2[0] - 1 && frame <= L2[1] + 1;
  const beamTrail = seg(frame, [L2[1], RESEAT], [0.35, 0]);
  const bw = CARD.w + 6;
  const bh = CARD.h + 6;

  return (
    <AbsoluteFill style={{ backgroundColor: C.charcoal }}>
      <AbsoluteFill style={{ opacity: macroIn }}>
        <PageCam2D pageW={PAGE_W} pageH={PAGE_H} keys={CAM_KEYS} ease={E.push} bg={C.charcoal}>
          {/* —— the display "page" —— */}
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(70% 55% at 50% 50%, #1b1916 0%, ${C.charcoal} 75%)` }} />
          {/* arch niche */}
          <div style={{ position: 'absolute', left: 190, top: 380, width: 700, height: 1120, borderRadius: '350px 350px 8px 8px', border: `1.5px solid ${C.gold}`, opacity: 0.28 }} />
          <div style={{ position: 'absolute', left: 214, top: 404, width: 652, height: 1096, borderRadius: '326px 326px 6px 6px', border: `1px solid ${C.gold}`, opacity: 0.12 }} />
          {/* kicker + rule */}
          <div style={{ position: 'absolute', top: 214, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 400, fontSize: T.label, letterSpacing: T.trackingWide, color: C.ivory, opacity: 0.9 }}>
            {p.kicker}
          </div>
          <div style={{ position: 'absolute', top: 290, left: 470, width: 140, height: 1.5, background: C.gold, opacity: 0.7 }} />
          {/* vertical side note */}
          <div style={{ position: 'absolute', left: 92, top: 960, transform: 'translate(-50%,-50%) rotate(-90deg)', whiteSpace: 'nowrap', fontFamily: F.sans, fontSize: T.micro, letterSpacing: T.trackingLabel, color: C.ivoryDim }}>
            {p.sideNote}
          </div>
          {/* plinth */}
          <div style={{ position: 'absolute', left: 160, top: 1430, width: 760, height: 120, background: `linear-gradient(180deg, ${C.charcoalLift}, #0a0a09)`, borderTop: `2px solid ${C.gold}`, boxShadow: '0 30px 60px rgba(0,0,0,0.7)' }} />
          <div style={{ position: 'absolute', left: 160, top: 1432, width: 760, height: 40, background: 'linear-gradient(180deg, rgba(212,175,55,0.18), transparent)' }} />

          {/* rim light along the near edge of the tilted plane */}
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, background: 'rgba(241,217,138,0.6)', filter: 'blur(6px)', opacity: 0.5 * Math.min(1, lift + Math.max(0, (frame - LOCK) / 16)) }} />

          <div style={{ transformStyle: 'preserve-3d' }}>
            {/* vacated slot + breathing gold outline */}
            {slotVis > 0.02 ? (
              <div style={{ position: 'absolute', left: CARD.x - 2, top: CARD.y - 2, width: CARD.w + 4, height: CARD.h + 4, background: '#121110', borderRadius: RADIUS, boxShadow: `inset 0 0 30px rgba(212,175,55,${0.14 * slotEdge})`, opacity: slotVis }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: RADIUS, border: `1.5px solid ${C.gold}`, opacity: slotEdge }} />
              </div>
            ) : null}

            {/* the levitating bottle plate */}
            <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: `translateZ(${z}px) scale(${press})`, transformOrigin: 'center center', transformStyle: 'preserve-3d' }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: RADIUS, overflow: 'hidden', boxShadow: landed ? 'none' : shadow, background: `linear-gradient(170deg, #1d1b17 0%, #121110 60%, #0c0b0a 100%)` }}>
                <Img src={staticFile(p.bottle)} style={{ position: 'absolute', left: 20, top: 40, width: CARD.w - 40, height: (CARD.w - 40) * (2000 / 1200), objectFit: 'contain' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(248,245,240,0.16), transparent 42%)', opacity: lift }} />
              </div>
              <div style={{ position: 'absolute', inset: 0, borderRadius: RADIUS, boxShadow: `inset 0 0 0 1px rgba(212,175,55,${0.25 + 0.45 * lift})` }} />

              {(beam1On || beam2On) && lift > 0.4 ? (
                <svg width={bw} height={bh} viewBox={`0 0 ${bw} ${bh}`} style={{ position: 'absolute', left: -3, top: -3, overflow: 'visible', opacity: beam1On ? 1 : 0.62, filter: `drop-shadow(0 0 6px ${C.gold}) drop-shadow(0 0 18px rgba(241,217,138,0.55))` }}>
                  <rect x={2} y={2} width={bw - 4} height={bh - 4} rx={RADIUS} fill="none" stroke={C.gold} strokeWidth={beam1On ? 5 : 3.5} strokeLinecap="round" pathLength={1} strokeDasharray="0.14 1" strokeDashoffset={-(beam1On ? beam1Prog : beam2Prog)} />
                  <rect x={2} y={2} width={bw - 4} height={bh - 4} rx={RADIUS} fill="none" stroke="rgba(255,248,226,0.98)" strokeWidth={beam1On ? 2.5 : 1.75} strokeLinecap="round" pathLength={1} strokeDasharray="0.14 1" strokeDashoffset={-(beam1On ? beam1Prog : beam2Prog)} />
                </svg>
              ) : null}
              {beamTrail > 0.01 ? <div style={{ position: 'absolute', inset: -3, borderRadius: RADIUS + 3, border: `1.5px solid ${C.gold}`, opacity: beamTrail }} /> : null}
            </div>
          </div>
        </PageCam2D>

        {/* spotlight: darkness everywhere except a warm pool, then a soft screen-glow */}
        <AbsoluteFill style={{ background: `radial-gradient(${poolRx}px ${poolRy}px at ${spotX}% ${spotY}%, rgba(0,0,0,0) 0%, rgba(0,0,0,${dark * 0.4}) 55%, rgba(0,0,0,${dark}) 100%)`, opacity: spotOn }} />
        <AbsoluteFill style={{ background: `radial-gradient(${poolRx * 0.8}px ${poolRy * 0.8}px at ${spotX}% ${spotY}%, rgba(255,236,200,0.16), rgba(255,236,200,0.04) 50%, transparent 75%)`, mixBlendMode: 'screen', opacity: spotOn }} />
        <GoldDust seed={11} count={26} size={[1.5, 3.5]} opacity={0.45} drift={0.25} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
