// Single source of truth for timing. Everything (shots, beat-pinned motion, SFX) is
// written in beats. Swap the music → re-run scripts/analyze-beats.py → update the two
// constants below; the whole film re-flows.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL = 450; // 15 s

export const BPM = 110;
export const BEAT_INT = 60 / BPM; // 0.54545 s = 16.36 f
export const SOURCE_BEAT0 = 0.0; // analysis truth of the source track (never mix render offsets in)
export const OUTPUT_AUDIO_OFFSET_SEC = 0.0; // measured render-pipeline offset (sound-design §4.6)

export const beatT = (n: number) => SOURCE_BEAT0 + OUTPUT_AUDIO_OFFSET_SEC + n * BEAT_INT;
export const beatF = (n: number) => Math.round(beatT(n) * FPS);

// Shot boundaries — all on integer beats except the 27.5-beat end (= 450f).
export const SHOTS = {
  hero: { id: 'hero', label: 'S1 Hero Reveal', fromBeat: 0, toBeat: 9 }, // 0–147f
  macro: { id: 'macro', label: 'S2 Macro · Oud & Musk', fromBeat: 9, toBeat: 15 }, // 147–245f
  title: { id: 'title', label: 'S3 Kinetic Wordmark', fromBeat: 15, toBeat: 21 }, // 245–344f
  cta: { id: 'cta', label: 'S4 CTA End Card', fromBeat: 21, toBeat: 27.5 }, // 344–450f
} as const;

export type ShotKey = keyof typeof SHOTS;
export const shotFrom = (k: ShotKey) => beatF(SHOTS[k].fromBeat);
export const shotTo = (k: ShotKey) => (SHOTS[k].toBeat >= 27.5 ? TOTAL : beatF(SHOTS[k].toBeat));
export const shotDur = (k: ShotKey) => shotTo(k) - shotFrom(k);
/** frame of absolute beat n, relative to the start of shot k */
export const localBeat = (k: ShotKey, n: number) => beatF(n) - shotFrom(k);

// ── Beat-pinned cues (absolute beats). Shots read these via localBeat(). ──
export const CUES = {
  heroLock: 2, // spotlight locks on the bottle (card: f32)
  heroRise: 3, // bottle lifts off the plinth (card: f48)
  heroBeam1: 3.6,
  heroBeam2: 4.9,
  heroReseat: 8, // touchdown (card: f130)
  macroOudLabel: 10,
  macroMuskLabel: 12.5,
  titleDrawStart: 16, // all glyphs start together
  titleDrawEnd: 19, // …and finish together, on the accent hit
  titleProduct: 19.5,
  ctaButton: 21.5, // ORDER NOW button pops in
  ctaTap: 22.5, // finger tap on ORDER NOW
  ctaLockup: 24, // wordmark + url settle in after the strip-away
} as const;

// ── SFX: pinned by the sample's internal peak, not by file start (music-beat-sync §4). ──
// peakF = measured peak offset inside the file (scripts in README → "Re-measure SFX peaks").
type Sfx = { id: string; src: string; atBeat: number; peakF: number; volume: number; trimF?: number };
export const SFX_TABLE: Sfx[] = [
  { id: 'hero-whoosh', src: 'audio/sfx/whoosh-big.mp3', atBeat: CUES.heroRise, peakF: 21.6, volume: 0.34 },
  { id: 'hero-beam', src: 'audio/sfx/sparkle-touch.mp3', atBeat: CUES.heroBeam1, peakF: 14.2, volume: 0.3 },
  { id: 'hero-reseat', src: 'audio/sfx/transition-snap.mp3', atBeat: CUES.heroReseat, peakF: 3.5, volume: 0.36 },
  { id: 'macro-in', src: 'audio/sfx/air-woosh-deep.mp3', atBeat: 9, peakF: 14.6, volume: 0.3 },
  { id: 'macro-oud', src: 'audio/sfx/transition-soft.mp3', atBeat: CUES.macroOudLabel, peakF: 13.6, volume: 0.22 },
  { id: 'macro-musk', src: 'audio/sfx/transition-soft.mp3', atBeat: CUES.macroMuskLabel, peakF: 13.6, volume: 0.18 },
  { id: 'title-riser', src: 'audio/sfx/riser-cine.mp3', atBeat: CUES.titleDrawEnd, peakF: 35.0, volume: 0.26, trimF: 0 },
  { id: 'title-shimmer', src: 'audio/sfx/shimmer-sparkle-sweep.mp3', atBeat: CUES.titleDrawEnd, peakF: 27.9, volume: 0.3 },
  { id: 'cta-tap', src: 'audio/sfx/switch-tap.mp3', atBeat: CUES.ctaTap, peakF: 0.2, volume: 0.42 },
  { id: 'cta-pop', src: 'audio/sfx/sparkle-touch.mp3', atBeat: CUES.ctaButton, peakF: 14.2, volume: 0.18 },
  { id: 'cta-chime', src: 'audio/sfx/chime-crystal.mp3', atBeat: CUES.ctaLockup, peakF: 6.3, volume: 0.28 },
];

/** absolute start frame of a SFX so that its peak lands on the beat; may need a trim if < 0 */
export const sfxFrom = (s: Sfx) => Math.round(beatT(s.atBeat) * FPS - s.peakF);

export const BGM_VOLUME = 0.55;
