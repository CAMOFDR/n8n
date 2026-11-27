import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, random } from "remotion";
import {
  C, Paper, Triangle, Zigzag, Halftone, Tape, usePop, ease, toArabicDigits,
  lalezar, amiri, cairo, anton, elite, Grain,
} from "./kit";
import { Rocket, Smoke } from "./Rocket";

const ar: React.CSSProperties = { direction: "rtl" };

/** slow camera push for every scene */
const Camera: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [1, 1.05]);
  const x = interpolate(f, [0, dur], [0, -12]);
  return <AbsoluteFill style={{ transform: `scale(${s}) translateX(${x}px)` }}>{children}</AbsoluteFill>;
};

const Newspaper: React.FC<{
  seed: string; w: number; h: number; headline: string; date: string; body: string; style?: React.CSSProperties; headSize?: number;
}> = ({ seed, w, h, headline, date, body, style, headSize = 56 }) => (
  <Paper seed={seed} style={{ position: "absolute", width: w, height: h, ...style }} color="#f1ead9">
    <div style={{ ...ar, padding: "26px 30px", color: C.ink }}>
      <div style={{ fontFamily: amiri, fontWeight: 700, fontSize: 40, textAlign: "center", lineHeight: 1 }}>المُراسِل المسائي</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: cairo, fontSize: 15, borderTop: "2px solid #111", borderBottom: "1px solid #111", marginTop: 10, padding: "3px 0" }}>
        <span>{date}</span>
        <span>طبعة أخيرة</span>
      </div>
      <div style={{ fontFamily: lalezar, fontSize: headSize, lineHeight: 1.05, marginTop: 14 }}>{headline}</div>
      <div style={{ fontFamily: amiri, fontSize: 19, lineHeight: 1.45, marginTop: 10, textAlign: "justify", opacity: 0.85 }}>{body}</div>
    </div>
  </Paper>
);

/* ───────────────────────── Scene 1 : Title ───────────────────────── */
export const SceneTitle: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const tri = usePop(4);
  const circle = usePop(10);
  const tape = usePop(18);
  const title = usePop(24, 10);
  const date = usePop(34);
  const paper = usePop(48);
  const rise = interpolate(f, [20, dur + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * t });
  const shake = f > 20 ? Math.sin(f * 2.3) * 2 * (1 - rise) : 0;
  return (
    <Camera dur={dur}>
      <Triangle size={260} style={{ left: 170, top: 120, transform: `translateY(${(1 - tri) * -300}px) rotate(${(1 - tri) * -40}deg)` }} />
      <Halftone w={260} h={200} id="t1" style={{ right: 200, bottom: 150, opacity: ease(f, 40, 60) }} />
      <div style={{ position: "absolute", left: 260, top: 560, width: 300, height: 300, borderRadius: "50%", background: C.paperDark, transform: `scale(${circle})` }} />
      <Tape style={{ left: 300, top: 440, transform: `translateX(${(1 - tape) * -500}px) rotate(-1.5deg)` }}>
        صيف ٦٩ · دفتر القصاصات، صفحة ١
      </Tape>
      <Paper seed="lift" style={{ position: "absolute", left: 300, top: 510, width: 600, height: 240, transform: `scale(${title}) rotate(${-2 + (1 - title) * 8}deg)` }}>
        <div style={{ ...ar, fontFamily: lalezar, fontSize: 190, lineHeight: "240px", textAlign: "center", color: C.ink }}>الإقلاع</div>
      </Paper>
      <div style={{ ...ar, position: "absolute", left: 300, top: 778, width: 600, textAlign: "center", fontFamily: cairo, fontWeight: 600, fontSize: 26, color: C.ink, opacity: date, letterSpacing: 1 }}>
        ١٦ يوليو ١٩٦٩ · ٩:٣٢ صباحًا · كيب كينيدي، فلوريدا
      </div>
      {/* rocket */}
      <div style={{ position: "absolute", left: 960 - 50, top: interpolate(rise, [0, 1], [300, -900]) + shake, transform: `translateX(${shake}px)` }}>
        <Rocket height={620} flame={f > 18} />
      </div>
      <div style={{ position: "absolute", left: 960 - 330, top: 690, opacity: ease(f, 16, 30) * ease(f, 150, 186, 1, 0.4) }}>
        <Smoke progress={ease(f, 16, 120)} width={660} seed="a" />
      </div>
      <Zigzag width={190} progress={ease(f, 40, 70)} style={{ right: 330, top: 300 }} />
      <Newspaper
        seed="news1" w={430} h={330}
        style={{ right: 230, top: 420, transform: `translateY(${(1 - paper) * 700}px) rotate(${3 - (1 - paper) * 10}deg)` }}
        date="الأربعاء ١٦ يوليو" headline="ثلاثة رجال يشقّون السماء"
        body="على متن قوة دفع تبلغ ٧٫٥ مليون رطل، تجاوز الطاقم برج الإطلاق في اثنتي عشرة ثانية، واتجه في رحلة يبلغ طولها ربع مليون ميل."
      />
    </Camera>
  );
};

/* ───────────────────────── Scene 2 : Thrust ───────────────────────── */
export const SceneThrust: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const card = usePop(6, 10);
  const label = usePop(20);
  const tape = usePop(60);
  const n = ease(f, 10, 80, 0, 7.5);
  const rocketY = interpolate(f, [0, dur], [260, -260]);
  return (
    <Camera dur={dur}>
      <Triangle size={180} style={{ right: 140, bottom: 120, transform: `rotate(${180 + ease(f, 0, 40, 40, 0)}deg)` }} />
      <Halftone w={420} h={300} id="t2" style={{ left: 90, top: 70 }} />
      <div style={{ position: "absolute", left: 330, top: rocketY }}>
        <Rocket height={760} />
      </div>
      <Paper seed="num" style={{ position: "absolute", right: 260, top: 230, width: 820, height: 380, transform: `scale(${card}) rotate(2deg)` }}>
        <div style={{ ...ar, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 24, color: C.ink, paddingTop: 20 }}>
          <span style={{ fontFamily: lalezar, fontSize: 300, lineHeight: "330px" }}>{toArabicDigits(n.toFixed(1)).replace(".", "٫")}</span>
          <span style={{ fontFamily: lalezar, fontSize: 90, color: C.redDark }}>مليون</span>
        </div>
      </Paper>
      <Tape size={46} style={{ right: 330, top: 640, transform: `translateX(${(1 - label) * 900}px) rotate(-1deg)` }}>
        رطل من قوة الدفع عند الإطلاق
      </Tape>
      <Paper seed="note2" color={C.cream} style={{ position: "absolute", right: 560, top: 760, width: 520, height: 110, transform: `scale(${tape}) rotate(-3deg)` }}>
        <div style={{ ...ar, fontFamily: cairo, fontWeight: 900, fontSize: 40, lineHeight: "110px", textAlign: "center", color: C.ink }}>
          تجاوز البرج في <span style={{ color: C.redDark }}>١٢ ثانية</span>
        </div>
      </Paper>
      <Zigzag width={160} progress={ease(f, 30, 60)} style={{ right: 200, top: 150 }} color={C.cream} />
    </Camera>
  );
};

/* ───────────────────────── Scene 3 : Crew ───────────────────────── */
const crew = [
  { name: "نيل آرمسترونغ", role: "قائد المهمة", seed: "c1" },
  { name: "باز ألدرين", role: "طيار المركبة القمرية", seed: "c2" },
  { name: "مايكل كولينز", role: "طيار وحدة القيادة", seed: "c3" },
];

const Portrait: React.FC<{ seed: string }> = ({ seed }) => (
  <svg width="100%" height="100%" viewBox="0 0 200 220">
    <defs>
      <pattern id={`dots-${seed}`} width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3.5" cy="3.5" r="2.4" fill="#1a1715" />
      </pattern>
    </defs>
    <rect width="200" height="220" fill="#c9c2b2" />
    <rect width="200" height="220" fill={`url(#dots-${seed})`} opacity="0.25" />
    {/* astronaut helmet silhouette */}
    <path d="M30 220 Q30 150 100 145 Q170 150 170 220 Z" fill="#e9e4da" stroke="#1a1715" strokeWidth="4" />
    <circle cx="100" cy="92" r="58" fill="#e9e4da" stroke="#1a1715" strokeWidth="5" />
    <ellipse cx="100" cy="96" rx="40" ry="34" fill="#1a1715" />
    <ellipse cx="86" cy="84" rx="12" ry="7" fill="#fff" opacity="0.6" />
    <rect x="70" y="172" width="60" height="10" fill="#1a1715" />
  </svg>
);

export const SceneCrew: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const head = usePop(4);
  return (
    <Camera dur={dur}>
      <Tape size={52} style={{ right: 220, top: 110, transform: `translateY(${(1 - head) * -300}px) rotate(1deg)` }}>
        الطاقم · ثلاثة رجال ومهمة واحدة
      </Tape>
      <Triangle size={150} style={{ left: 120, top: 90, transform: `scale(${head}) rotate(-12deg)` }} />
      <Zigzag width={170} progress={ease(f, 20, 50)} style={{ left: 330, top: 160 }} />
      {crew.map((c, i) => {
        const p = usePop(18 + i * 14, 11);
        const x = 1460 - i * 520;
        const rot = [-3, 2, -1.5][i];
        return (
          <div key={c.seed} style={{ position: "absolute", left: x - 230, top: 260, width: 400, transform: `translateY(${(1 - p) * 900}px) rotate(${rot}deg)` }}>
            <Paper seed={c.seed} color="#f4efe2" style={{ width: 400, height: 470 }} amp={1}>
              <div style={{ position: "absolute", left: 24, right: 24, top: 24, height: 330 }}>
                <Portrait seed={c.seed} />
              </div>
              <div style={{ ...ar, position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: cairo, fontWeight: 600, fontSize: 28, color: C.redDark }}>
                {c.role}
              </div>
            </Paper>
            <Tape size={38} style={{ position: "relative", marginTop: -18, marginLeft: 40, display: "inline-block", transform: `rotate(${-rot * 1.5}deg) scale(${usePop(34 + i * 14)})` }}>
              {c.name}
            </Tape>
          </div>
        );
      })}
    </Camera>
  );
};

/* ───────────────────────── Scene 4 : Journey ───────────────────────── */
export const SceneJourney: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const earth = usePop(4);
  const moon = usePop(14);
  const path = ease(f, 20, 120);
  const km = Math.round(ease(f, 20, 120, 0, 384400));
  // quadratic bezier path
  const P0 = { x: 1500, y: 640 }, P1 = { x: 960, y: 140 }, P2 = { x: 440, y: 560 };
  const t = path;
  const bx = (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t ** 2 * P2.x;
  const by = (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t ** 2 * P2.y;
  const dx = 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dy = 2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const d = `M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`;
  const counter = usePop(30);
  const days = usePop(100);
  return (
    <Camera dur={dur}>
      {/* stars */}
      {new Array(30).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: random(`sx${i}`) * 1920, top: random(`sy${i}`) * 600, width: 6, height: 6, background: C.cream, transform: `rotate(45deg) scale(${0.5 + 0.5 * Math.sin(f / 8 + i)})`, opacity: 0.7 }} />
      ))}
      {/* Earth */}
      <div style={{ position: "absolute", left: 1400, top: 560, width: 380, height: 380, transform: `scale(${earth})` }}>
        <Paper seed="earth" color={C.cream} style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden" }} amp={0.4}>
          <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
            <path d="M20 30 Q35 18 48 30 Q52 45 38 50 Q30 62 22 52 Q14 42 20 30Z M60 55 Q75 50 82 62 Q80 78 66 80 Q56 70 60 55Z M55 15 Q65 10 72 20 Q65 28 58 24Z" fill={C.ink} />
          </svg>
        </Paper>
        <Tape size={34} style={{ bottom: -30, left: 110 }}>الأرض</Tape>
      </div>
      {/* Moon */}
      <div style={{ position: "absolute", left: 240, top: 470, width: 260, height: 260, transform: `scale(${moon})` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#d9d4ca", boxShadow: "6px 10px 0 rgba(0,0,0,0.28)", position: "relative", overflow: "hidden" }}>
          {[[30, 30, 20], [60, 55, 26], [40, 70, 12], [70, 25, 10]].map(([x, y, r], i) => (
            <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, borderRadius: "50%", background: "#a9a49a", boxShadow: "inset 4px 4px 0 rgba(0,0,0,0.25)" }} />
          ))}
          <Grain opacity={0.5} id="moon" />
        </div>
        <Tape size={34} style={{ bottom: -30, left: 70 }}>القمر</Tape>
      </div>
      {/* path */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="18 16" pathLength={1000} style={{ strokeDasharray: "18 16" }} opacity={0.2} />
        <path d={d} fill="none" stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray={`${path} 1`} />
      </svg>
      <div style={{ position: "absolute", left: bx - 15, top: by - 70, transform: `rotate(${ang}deg) scale(${path > 0 && path < 1 ? 1 : 0.0001})`, transformOrigin: "15px 70px" }}>
        <Rocket height={140} flame />
      </div>
      {/* counter */}
      <Paper seed="km" style={{ position: "absolute", left: 640, top: 640, width: 640, height: 190, transform: `scale(${counter}) rotate(-2deg)` }}>
        <div style={{ ...ar, textAlign: "center", fontFamily: lalezar, fontSize: 130, lineHeight: "190px", color: C.ink }}>
          {toArabicDigits(km.toLocaleString("en-US")).replace(/,/g, "٬")} <span style={{ fontSize: 70, color: C.redDark }}>كم</span>
        </div>
      </Paper>
      <Tape size={40} style={{ left: 760, top: 860, transform: `scale(${days}) rotate(1.5deg)` }}>
        رحلة استغرقت ٤ أيام كاملة
      </Tape>
      <Halftone w={300} h={200} id="t4" style={{ left: 60, top: 60 }} />
    </Camera>
  );
};

/* ───────────────────────── Scene 5 : Landing ───────────────────────── */
export const SceneLanding: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const ground = usePop(2, 14);
  const step = usePop(30, 9);
  const quote = usePop(56, 11);
  const paper = usePop(16);
  return (
    <Camera dur={dur}>
      <Triangle size={220} style={{ right: 150, top: 90, transform: `rotate(${ease(f, 0, 30, -90, 8)}deg)` }} />
      {/* lunar ground */}
      <div style={{ position: "absolute", left: -60, right: -60, bottom: -40, height: 420, transform: `translateY(${(1 - ground) * 450}px)` }}>
        <Paper seed="ground" color="#cfc9bd" style={{ width: "100%", height: "100%" }} amp={5}>
          {[[10, 40, 70], [32, 60, 40], [58, 30, 90], [80, 55, 50], [92, 20, 30]].map(([x, y, r], i) => (
            <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 0.7, borderRadius: "50%", background: "#a39d90", boxShadow: "inset 6px 6px 0 rgba(0,0,0,0.2)" }} />
          ))}
        </Paper>
      </div>
      {/* footprint */}
      <svg width={240} height={340} viewBox="0 0 120 170" style={{ position: "absolute", left: 1320, top: 640, transform: `rotate(-18deg) scale(${step})`, opacity: 0.92 }}>
        <path d="M60 10 C95 10 100 50 95 80 C90 110 92 140 75 160 C60 172 40 165 35 145 C28 115 22 90 25 60 C28 25 40 10 60 10 Z" fill={C.ink} />
        {new Array(7).fill(0).map((_, i) => (
          <rect key={i} x="25" y={30 + i * 18} width="72" height="6" fill="#cfc9bd" opacity="0.8" />
        ))}
      </svg>
      <Newspaper
        seed="news2" w={560} h={400} headSize={70}
        style={{ left: 140, top: 160, transform: `translateX(${(1 - paper) * -900}px) rotate(-3deg)` }}
        date="الأحد ٢٠ يوليو ١٩٦٩" headline="الإنسان يمشي على القمر"
        body="هبطت المركبة «النسر» في بحر السكون، وبعد ساعات نزل أول إنسان على سطح عالم آخر، بينما تابع العالم البث بأنفاس محبوسة."
      />
      <Paper seed="quote" color={C.cream} style={{ position: "absolute", left: 790, top: 250, width: 820, height: 290, transform: `scale(${quote}) rotate(1.5deg)` }}>
        <div style={{ ...ar, padding: "36px 50px", fontFamily: amiri, fontWeight: 700, fontSize: 56, lineHeight: 1.35, color: C.ink, textAlign: "center" }}>
          «هذه خطوة صغيرة لإنسان،
          <br />
          لكنها <span style={{ background: C.ink, color: C.cream, padding: "0 12px" }}>قفزة عملاقة</span> للبشرية»
        </div>
      </Paper>
      <Tape size={30} font={elite} style={{ left: 1180, top: 560, direction: "ltr", transform: `scale(${usePop(80)}) rotate(-2deg)` }}>
        JULY 20, 1969 · 10:56 P.M. EDT
      </Tape>
    </Camera>
  );
};

/* ───────────────────────── Scene 6 : Outro ───────────────────────── */
export const SceneOutro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const n = Math.round(ease(f, 8, 70, 0, 600));
  const a = usePop(4);
  const b = usePop(70, 10);
  const c = usePop(92);
  return (
    <Camera dur={dur}>
      <Halftone w={500} h={320} id="t6" style={{ right: 80, bottom: 80 }} />
      <Triangle size={300} style={{ left: 140, bottom: 110, transform: `scale(${b}) rotate(-8deg)` }} />
      <div style={{ position: "absolute", right: 170, top: 120, width: 260, height: 260, borderRadius: "50%", background: C.paperDark, transform: `scale(${a})` }} />
      <Paper seed="tv" style={{ position: "absolute", left: 560, top: 130, width: 800, height: 260, transform: `scale(${a}) rotate(-1.5deg)` }}>
        <div style={{ ...ar, textAlign: "center", color: C.ink, fontFamily: lalezar, fontSize: 200, lineHeight: "260px" }}>
          {toArabicDigits(n)} <span style={{ fontSize: 80, color: C.redDark }}>مليون</span>
        </div>
      </Paper>
      <Tape size={40} style={{ left: 660, top: 410, transform: `translateX(${(1 - a) * 1200}px)` }}>
        شخص تابعوا البث المباشر حول العالم
      </Tape>
      <Paper seed="end" color={C.ink} style={{ position: "absolute", left: 460, top: 560, width: 1000, height: 250, transform: `scale(${b}) rotate(1.5deg)` }}>
        <div style={{ ...ar, textAlign: "center", color: C.cream, fontFamily: lalezar, fontSize: 130, lineHeight: "250px" }}>صيفٌ غيّر كل شيء</div>
      </Paper>
      <Zigzag width={220} progress={ease(f, 80, 110)} style={{ left: 1250, top: 850 }} />
      <div style={{ ...ar, position: "absolute", left: 0, right: 0, top: 850, textAlign: "center", fontFamily: anton, fontSize: 34, letterSpacing: 6, color: C.ink, opacity: c }}>
        APOLLO 11 · 1969
      </div>
    </Camera>
  );
};
