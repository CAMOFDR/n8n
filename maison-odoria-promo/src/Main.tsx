// Main composition — sequences, BGM and SFX all derive from timeline.ts (single source of truth).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { z } from 'zod';
import { C, useBundledFonts } from './theme';
import { ASSETS } from './config/brand';
import { BGM_VOLUME, SFX_TABLE, TOTAL, sfxFrom, shotDur, shotFrom } from './timeline';
import { S1HeroReveal } from './shots/S1HeroReveal';
import { S2MacroNotes } from './shots/S2MacroNotes';
import { S3KineticWordmark } from './shots/S3KineticWordmark';
import { S4CtaEndCard } from './shots/S4CtaEndCard';
import { FilmFinish } from './components/FilmFinish';

export const mainSchema = z.object({
  bgm: z.boolean(), // false → render the "no BGM, SFX kept" deliverable
  sfx: z.boolean(),
});
export type MainProps = z.infer<typeof mainSchema>;

export const SHOT_COMPONENTS = {
  hero: S1HeroReveal,
  macro: S2MacroNotes,
  title: S3KineticWordmark,
  cta: S4CtaEndCard,
} as const;

export const sfxDuration = 90;

export const OdoriaMain: React.FC<MainProps> = ({ bgm = true, sfx = true }) => {
  useBundledFonts();
  return (
  <AbsoluteFill style={{ backgroundColor: C.charcoal }}>
    {(Object.keys(SHOT_COMPONENTS) as (keyof typeof SHOT_COMPONENTS)[]).map((k) => {
      const Comp = SHOT_COMPONENTS[k];
      return (
        <Sequence key={k} name={k} from={shotFrom(k)} durationInFrames={shotDur(k)}>
          <Comp />
        </Sequence>
      );
    })}
    <FilmFinish />

    {bgm ? (
      <Audio
        src={staticFile(ASSETS.bgm)}
        volume={(f) => interpolate(f, [0, 6, TOTAL - 24, TOTAL], [0, BGM_VOLUME, BGM_VOLUME, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
    ) : null}
    {sfx
      ? SFX_TABLE.map((s) => {
          const from = sfxFrom(s);
          const trim = Math.max(0, -from);
          return (
            <Sequence key={s.id} name={`sfx:${s.id}`} from={Math.max(0, from)} durationInFrames={sfxDuration}>
              <Audio src={staticFile(s.src)} volume={s.volume} trimBefore={trim} />
            </Sequence>
          );
        })
      : null}
  </AbsoluteFill>
  );
};
