import React from 'react';
import { Composition } from 'remotion';
import { OdoriaMain, mainSchema } from './Main';
import { useBundledFonts } from './theme';
import { FPS, HEIGHT, TOTAL, WIDTH, shotDur } from './timeline';
import { S1HeroReveal } from './shots/S1HeroReveal';
import { S2MacroNotes } from './shots/S2MacroNotes';
import { S3KineticWordmark } from './shots/S3KineticWordmark';
import { S4CtaEndCard } from './shots/S4CtaEndCard';

const withFonts = (C: React.FC) => {
  const Wrapped: React.FC = () => {
    useBundledFonts();
    return <C />;
  };
  return Wrapped;
};
const Hero = withFonts(S1HeroReveal);
const Macro = withFonts(S2MacroNotes);
const Title = withFonts(S3KineticWordmark);
const Cta = withFonts(S4CtaEndCard);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="OdoriaPromo" component={OdoriaMain} schema={mainSchema} defaultProps={{ bgm: true, sfx: true }} durationInFrames={TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* individual shots for focused previewing in Studio */}
    <Composition id="Shot-1-HeroReveal" component={Hero} durationInFrames={shotDur('hero')} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Shot-2-MacroNotes" component={Macro} durationInFrames={shotDur('macro')} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Shot-3-KineticWordmark" component={Title} durationInFrames={shotDur('title')} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Shot-4-CtaEndCard" component={Cta} durationInFrames={shotDur('cta')} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
