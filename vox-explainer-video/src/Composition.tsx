import React from "react";
import { AbsoluteFill, Composition, Sequence, Audio, staticFile, useCurrentFrame, interpolate } from "remotion";
import { RedBackground, Paper, C, Subtitle } from "./kit";
import { SceneTitle, SceneThrust, SceneCrew, SceneJourney, SceneLanding, SceneOutro } from "./Scenes";

const SCENE = 180; // 6s @30fps
const scenes = [SceneTitle, SceneThrust, SceneCrew, SceneJourney, SceneLanding, SceneOutro];

const subtitles = [
  "صباح ١٦ يوليو ١٩٦٩… العالم كله يحبس أنفاسه.",
  "سبعة ملايين ونصف رطل من الدفع تهزّ الأرض.",
  "ثلاثة رجال على متن صاروخ نحو المجهول.",
  "أربعة أيام لعبور ٣٨٤ ألف كيلومتر.",
  "ثم… أول خطوة لإنسان على سطح القمر.",
  "لحظة واحدة شاهدها ٦٠٠ مليون إنسان.",
];

/** torn paper strip that sweeps across between scenes */
const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 16], [2200, -2600], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Paper seed="wipe" color={C.ink} amp={0.6} style={{ position: "absolute", top: -200, left: x, width: 1400, height: 1500, transform: "rotate(8deg)" }} />
      <Paper seed="wipe2" color={C.paper} amp={0.6} style={{ position: "absolute", top: -200, left: x + 1300, width: 260, height: 1500, transform: "rotate(8deg)" }} />
    </AbsoluteFill>
  );
};

export const MyComponent: React.FC = () => (
  <AbsoluteFill style={{ background: C.red, overflow: "hidden" }}>
    <RedBackground />
    {scenes.map((S, i) => (
      <Sequence key={i} from={i * SCENE} durationInFrames={SCENE + (i < scenes.length - 1 ? 8 : 0)} premountFor={30}>
        <S dur={SCENE} />
      </Sequence>
    ))}
    {scenes.slice(1).map((_, i) => (
      <Sequence key={`w${i}`} from={(i + 1) * SCENE - 8} durationInFrames={18}>
        <Wipe />
      </Sequence>
    ))}
    {subtitles.map((s, i) => (
      <Subtitle key={i} text={s} start={i * SCENE + 12} end={(i + 1) * SCENE - 10} />
    ))}
    {/* vignette */}
    <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(40,0,0,0.55)", pointerEvents: "none" }} />
    <Audio src={staticFile("score.wav")} />
  </AbsoluteFill>
);

export const MyComposition = () => (
  <Composition id="VoxExplainer" component={MyComponent} durationInFrames={SCENE * 6} fps={30} width={1920} height={1080} />
);
