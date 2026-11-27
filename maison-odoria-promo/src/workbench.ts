// Workbench manifest (video-shotcraft workbench, `node workbench/scripts/open.mjs <this project>`).
// Imports the same tables Main.tsx renders from — no second copy of timing.
import { OdoriaMain, SHOT_COMPONENTS, sfxDuration } from './Main';
import { ASSETS } from './config/brand';
import { BGM_VOLUME, HEIGHT, SFX_TABLE, SHOTS, TOTAL, WIDTH, FPS, sfxFrom, shotDur, shotFrom, type ShotKey } from './timeline';
import { HERO_DEFAULTS } from './shots/S1HeroReveal';
import { MACRO_DEFAULTS } from './shots/S2MacroNotes';
import { TITLE_DEFAULTS } from './shots/S3KineticWordmark';
import { CTA_DEFAULTS } from './shots/S4CtaEndCard';
import { C } from './theme';

type Field = { type: string; key: string; label: string; default: unknown };
const text = (key: string, label: string, def: string): Field => ({ type: 'text', key, label, default: def });
const color = (key: string, label: string, def: string): Field => ({ type: 'color', key, label, default: def });

const SCHEMAS: Record<ShotKey, Field[]> = {
  hero: [text('kicker', 'Kicker', HERO_DEFAULTS.kicker), text('sideNote', 'Side note', HERO_DEFAULTS.sideNote)],
  macro: [text('header', 'Header', MACRO_DEFAULTS.header)],
  title: [
    text('product', 'Product (Latin)', TITLE_DEFAULTS.product),
    text('productAr', 'Product (Arabic)', TITLE_DEFAULTS.productAr),
    color('stroke', 'Wordmark stroke', TITLE_DEFAULTS.stroke),
  ],
  cta: [
    text('cta', 'CTA (Arabic)', CTA_DEFAULTS.cta),
    text('ctaLatin', 'CTA (Latin)', CTA_DEFAULTS.ctaLatin),
    text('url', 'URL', CTA_DEFAULTS.url),
    text('tagline', 'Tagline', CTA_DEFAULTS.tagline),
  ],
};

export const WORKBENCH = {
  name: 'Maison Odoria · Oud Éternel (9:16)',
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
  total: TOTAL,
  background: C.charcoal,
  shots: (Object.keys(SHOTS) as ShotKey[]).map((k) => ({
    id: SHOTS[k].id,
    label: SHOTS[k].label,
    from: shotFrom(k),
    duration: shotDur(k),
    component: SHOT_COMPONENTS[k],
    props: {},
    schema: SCHEMAS[k],
  })),
  transitions: [],
  captions: [],
  overlays: [],
  sfx: SFX_TABLE.map((s) => ({ from: Math.max(0, sfxFrom(s)), duration: sfxDuration, src: s.src, volume: s.volume })),
  bgm: [{ from: 0, duration: TOTAL, src: ASSETS.bgm, volume: BGM_VOLUME }],
  original: OdoriaMain,
};
