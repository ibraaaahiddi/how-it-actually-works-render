import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* ---------- brand ---------- */
const INK = "#070B14";
const BLUE = "#35C3FF";
const DEEP = "#0B62D6";
const AMBER = "#FF9E2C";
const AMBERL = "#FFC24B";
const FROST = "#E6ECF5";
const GREY = "#8A97AB";
const ROCK = "#3A465C";
const ROCKD = "#232B3D";
const CLAY = "#8B5E3C";
const WATER = "#1E7BFF";
const WATERC = "#4FC3FF";
const display = "'Arial Black','Segoe UI Black',Inter,sans-serif";
const mono = "Consolas,'Courier New',monospace";

/* ---------- timing (frames @30fps) ---------- */
const B = [201, 248, 229, 317, 311, 339];
const GAP = 6;
const S = [0, B[0] + GAP, B[0] + GAP + B[1] + GAP, B[0] + GAP + B[1] + GAP + B[2] + GAP,
  B[0] + GAP + B[1] + GAP + B[2] + GAP + B[3] + GAP,
  B[0] + GAP + B[1] + GAP + B[2] + GAP + B[3] + GAP + B[4] + GAP];
const END = S[5] + B[5];
export const DAM2_DURATION = END + 45;

const GROUND = 1150;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rng = (f: number, a: number, b: number, va: number, vb: number) =>
  interpolate(f, [a, b], [va, vb], clamp);

/* ---------- shared chrome ---------- */
const Watermark = () => {
  const f = useCurrentFrame();
  const o = rng(f, 0, 14, 0, 0.9);
  return (
    <div style={{position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o}}>
      <div style={{display: "flex", alignItems: "center", gap: 12}}>
        <div style={{width: 12, height: 12, borderRadius: 999, background: AMBER, boxShadow: `0 0 14px ${AMBER}`}} />
        <span style={{fontFamily: mono, fontSize: 26, letterSpacing: 6, color: BLUE, textTransform: "uppercase"}}>How It Actually Works</span>
      </div>
    </div>
  );
};

const BeatCounter = () => {
  const f = useCurrentFrame();
  let idx = 0;
  for (let i = 0; i < S.length; i++) if (f >= S[i]) idx = i;
  const o = rng(f, 0, 16, 0, 0.75);
  return (
    <div style={{position: "absolute", top: 176, right: 60, fontFamily: mono, fontSize: 26, letterSpacing: 3, color: GREY, opacity: o}}>
      {String(idx + 1).padStart(2, "0")} <span style={{color: "#3A465C"}}>/</span> 06
    </div>
  );
};

/* kinetic caption: words reveal in sync with the voice */
const Kinetic = ({text, start = 6, end = 9999, accent = []}: {text: string; start?: number; end?: number; accent?: string[]}) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const out = rng(f, end - 10, end, 1, 0);
  return (
    <div style={{position: "absolute", left: 0, right: 0, bottom: 250, display: "flex", justifyContent: "center", padding: "0 70px", opacity: out}}>
      <div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, rowGap: 2, maxWidth: 960}}>
        {words.map((w, i) => {
          const t = start + i * 3.5;
          const o = rng(f, t, t + 9, 0, 1);
          const yy = rng(f, t, t + 11, 16, 0);
          const key = w.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
          const hot = accent.some((a) => a.toUpperCase() === key);
          return (
            <span key={i} style={{opacity: o, transform: `translateY(${yy}px)`, fontFamily: mono, fontSize: 42, letterSpacing: 1, color: hot ? AMBER : FROST, textShadow: "0 4px 22px rgba(0,0,0,.95), 0 1px 2px rgba(0,0,0,1)"}}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const HookTitle = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame: f, fps, config: {damping: 16, stiffness: 120}});
  const out = rng(f, 62, 82, 1, 0);
  const o = Math.min(inS, out);
  const y = rng(inS, 0, 1, 40, 0);
  const pulse = 1 + Math.sin(f / 8) * 0.012;
  return (
    <div style={{position: "absolute", top: 430, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${y}px) scale(${pulse})`}}>
      <div style={{fontFamily: display, fontSize: 104, lineHeight: 1.0, color: FROST, textShadow: "0 6px 30px rgba(0,0,0,.8)"}}>HOW TO INVENT</div>
      <div style={{fontFamily: display, fontSize: 190, lineHeight: 1.0, color: AMBER, textShadow: "0 10px 44px rgba(255,120,0,.55), 0 0 90px rgba(255,120,0,.35)"}}>A DAM</div>
    </div>
  );
};

const EndCard = () => {
  const f = useCurrentFrame();
  const start = END - 30;
  const o = rng(f, start, start + 24, 0, 1);
  if (f < start) return null;
  return (
    <div style={{position: "absolute", inset: 0}}>
      <div style={{position: "absolute", inset: 0, background: INK, opacity: 0.68 * o}} />
      <div style={{position: "absolute", left: 0, right: 0, bottom: 360, textAlign: "center", opacity: o}}>
        <div style={{fontFamily: display, fontSize: 60, color: FROST}}>HOW IT ACTUALLY WORKS</div>
        <div style={{marginTop: 22, display: "flex", justifyContent: "center"}}>
          <div style={{background: AMBER, color: INK, fontFamily: display, fontSize: 40, padding: "14px 46px", borderRadius: 999, boxShadow: `0 0 40px rgba(255,120,0,.45)`}}>SUBSCRIBE</div>
        </div>
        <div style={{marginTop: 18, fontFamily: mono, fontSize: 22, letterSpacing: 3, color: GREY}}>NEW EXPLAINER EVERY WEEK</div>
      </div>
    </div>
  );
};

const ProgressBar = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return <div style={{position: "absolute", left: 0, bottom: 0, height: 7, width: `${(f / durationInFrames) * 100}%`, background: `linear-gradient(90deg, ${BLUE}, ${AMBER})`}} />;
};

/* ---------- cinematic layers ---------- */
const Atmosphere = () => (
  <div style={{position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 45% at 50% 60%, rgba(53,195,255,0.13), rgba(53,195,255,0) 72%)", pointerEvents: "none"}} />
);

const Vignette = () => (
  <div style={{position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none"}} />
);

const BottomScrim = () => (
  <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: 420, background: "linear-gradient(to bottom, rgba(4,6,12,0) 0%, rgba(4,6,12,0.48) 62%, rgba(4,6,12,0.76) 100%)", pointerEvents: "none"}} />
);

const Dust = () => {
  const f = useCurrentFrame();
  const parts = Array.from({length: 26}).map((_, i) => {
    const seed = (i * 7919) % 1000;
    const x = (seed / 1000) * 1080;
    const sp = 0.6 + ((i * 37) % 60) / 100;
    const y = 1920 - ((f * sp + seed * 1.7) % 2100);
    const o = 0.10 + ((i * 13) % 20) / 100;
    const r = 1.5 + ((i * 17) % 30) / 10;
    return <circle key={i} cx={x} cy={y} r={r} fill={i % 5 === 0 ? AMBERL : BLUE} opacity={o} />;
  });
  return <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>{parts}</svg>;
};

const SceneFlash = ({at}: {at: number}) => {
  const f = useCurrentFrame();
  const local = f - at;
  if (local < 0 || local > 9) return null;
  const o = interpolate(local, [0, 3, 9], [0, 0.16, 0], clamp);
  return <div style={{position: "absolute", inset: 0, background: "#BFE6FF", opacity: o, pointerEvents: "none"}} />;
};

const SceneWrap = ({children, dur}: {children: React.ReactNode; dur: number}) => {
  const f = useCurrentFrame();
  const s = rng(f, 0, dur, 1.0, 1.045);
  const y = rng(f, 0, dur, 0, -16);
  return <AbsoluteFill style={{transform: `scale(${s}) translateY(${y}px)`}}>{children}</AbsoluteFill>;
};

/* ---------- SVG helpers ---------- */
const Wave = ({y, f, speed, amp, color, width}: {y: number; f: number; speed: number; amp: number; color: string; width: number}) => {
  let d = `M -200 ${y}`;
  for (let x = -200; x <= 1400; x += 100) {
    const yy = y + Math.sin((x + f * speed) / 110) * amp;
    d += ` L ${x} ${yy}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={width} opacity={0.9} />;
};

const Bedrock = () => <rect x={0} y={GROUND} width={1080} height={770} fill={ROCKD} />;

/* ---------- SCENE 1 ---------- */
const Scene1 = ({dur}: {dur: number}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
        <rect x={0} y={GROUND} width={1080} height={340} fill={WATER} opacity={0.5} />
        <Wave y={GROUND} f={f} speed={7} amp={10} color={WATERC} width={7} />
        <Wave y={GROUND + 65} f={f} speed={11} amp={10} color={WATERC} width={6} />
        <Wave y={GROUND + 140} f={f} speed={15} amp={10} color={WATERC} width={6} />
        <rect x={0} y={GROUND + 340} width={1080} height={430} fill={ROCKD} />
        {[140, 320, 500, 680, 860].map((x, i) => {
          const t = 8 + i * 9;
          const p = spring({frame: f - t, fps: 30, config: {damping: 12, stiffness: 120}});
          const y = rng(p, 0, 1, -180, GROUND + 55);
          return (
            <g key={i} opacity={rng(f, t, t + 6, 0, 1)}>
              <rect x={x - 52} y={y - 44} width={104} height={88} rx={16} fill={ROCK} stroke={FROST} strokeWidth={4} />
            </g>
          );
        })}
        {f > 66 && (
          <g opacity={rng(f, 66, 86, 0, 0.95)}>
            {[230, 410, 590, 770].map((x, i) => (
              <path key={i} d={`M ${x} ${GROUND + 90} l 0 70 M ${x - 16} ${GROUND + 134} l 16 20 l 16 -20`} stroke={AMBERL} strokeWidth={7} fill="none" />
            ))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 2 ---------- */
const Scene2 = ({dur}: {dur: number}) => {
  const f = useCurrentFrame();
  const wallX = 720;
  const wallW = 300;
  const wallTop = 800;
  const lakeTop = rng(f, 18, dur - 8, GROUND, 910);
  const clay = rng(f, 22, 62, 0, 0.9);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
        <Bedrock />
        <defs>
          <clipPath id="lakeclip2"><rect x={0} y={0} width={wallX} height={1920} /></clipPath>
          <linearGradient id="clayg2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5A3720" />
            <stop offset="0.45" stopColor="#A9743F" />
            <stop offset="1" stopColor="#5A3720" />
          </linearGradient>
        </defs>
        <g clipPath="url(#lakeclip2)">
          {lakeTop < GROUND && <rect x={0} y={lakeTop} width={wallX} height={GROUND - lakeTop + 6} fill={WATER} opacity={0.62} />}
          {lakeTop < GROUND && <Wave y={lakeTop} f={f} speed={8} amp={10} color={WATERC} width={7} />}
        </g>
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => {
          const bx = wallX + c * 100;
          const by = wallTop + r * 88;
          return <rect key={`${r}${c}`} x={bx} y={by} width={96} height={82} rx={12} fill={ROCK} stroke={ROCKD} strokeWidth={4} opacity={rng(f, 6 + r * 7, 22 + r * 7, 0, 1)} />;
        }))}
        <rect x={wallX + 84} y={wallTop} width={wallW - 168} height={4 * 88 + 2} fill="url(#clayg2)" opacity={clay} />
        <g opacity={rng(f, 30, 58, 0, 1)}>
          {[wallTop + 84, wallTop + 172, wallTop + 260].map((y, i) => (
            <rect key={i} x={wallX + 84} y={y} width={wallW - 168} height={8} fill={AMBER} opacity={0.7} />
          ))}
        </g>
        {lakeTop < GROUND && <text x={360} y={lakeTop - 26} textAnchor="middle" fill={WATERC} fontFamily={mono} fontSize={40} letterSpacing={3}>LAKE</text>}
        {f > dur - 70 && <text x={540} y={700} textAnchor="middle" fill={AMBER} fontFamily={mono} fontSize={40} letterSpacing={2} opacity={rng(f, dur - 70, dur - 45, 0, 1)}>STILL RISING…</text>}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 3 ---------- */
const Scene3 = ({dur}: {dur: number}) => {
  const f = useCurrentFrame();
  const overflow = rng(f, 12, 52, 0, 1);
  const wash = rng(f, 62, dur - 6, 0, 1);
  const wallX = 720;
  const wallW = 300;
  const wallTop = 800;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
        <Bedrock />
        <rect x={0} y={810} width={wallX} height={GROUND - 810} fill={WATER} opacity={0.6} />
        <Wave y={810} f={f} speed={8} amp={10} color={WATERC} width={7} />
        {overflow > 0 && (
          <g opacity={overflow}>
            <path d={`M ${wallX - 60} 810 Q ${wallX + 40} 780 ${wallX + wallW + 30} 900`} stroke={WATERC} strokeWidth={26} fill="none" strokeLinecap="round" />
            <path d={`M ${wallX + wallW + 20} 900 L 1080 1010`} stroke={WATERC} strokeWidth={22} fill="none" strokeLinecap="round" />
            {Array.from({length: 10}).map((_, i) => {
              const t = i / 10;
              return <circle key={i} cx={wallX + 120 + t * 300 + Math.sin(f / 6 + i) * 18} cy={900 + t * 120 + ((f * 4 + i * 37) % 40)} r={5 + (i % 3) * 3} fill={WATERC} opacity={0.7} />;
            })}
          </g>
        )}
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => {
          const bx = wallX + c * 100;
          const by = wallTop + r * 88;
          const dx = wash * (90 + c * 60 + r * 30);
          const dy = wash * (150 + r * 70);
          return (
            <rect key={`${r}${c}`} x={bx + dx} y={by + dy} width={96} height={82} rx={12}
              transform={`rotate(${wash * (12 + c * 26 - r * 8)} ${bx + 48} ${by + 41})`}
              fill={ROCK} stroke={ROCKD} strokeWidth={4} opacity={1 - wash * 0.4} />
          );
        }))}
        <text x={540} y={650} textAnchor="middle" fill={AMBER} fontFamily={mono} fontSize={44} letterSpacing={2} opacity={rng(f, 48, 78, 0, 1)}>WALL WASHES AWAY</text>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 4 ---------- */
const Scene4 = ({dur}: {dur: number}) => {
  const f = useCurrentFrame();
  const cut = rng(f, 22, 72, 0, 1);
  const damX = 400;
  const damW = 150;
  const damTop = 820;
  const crestInset = 28;
  const crestX = damX + crestInset;
  const crestW = damW - crestInset * 2;
  const crestY = damTop;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
        <defs>
          <linearGradient id="dmg4" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2A3346" />
            <stop offset="1" stopColor="#4A5670" />
          </linearGradient>
        </defs>
        <Bedrock />
        <rect x={0} y={850} width={damX + 12} height={GROUND - 850 + 6} fill={WATER} opacity={0.58} />
        <Wave y={850} f={f} speed={8} amp={10} color={WATERC} width={7} />
        <path
          d={`M ${damX} ${GROUND} L ${damX + damW} ${GROUND} L ${crestX + crestW} ${crestY} L ${crestX} ${crestY} Z`}
          fill="url(#dmg4)" stroke={FROST} strokeWidth={4} strokeOpacity={0.55} />
        <rect x={crestX} y={crestY} width={crestW} height={40} fill={CLAY} />
        <g opacity={cut}>
          <path d={`M ${crestX + crestW} ${crestY + 2} L 1080 ${crestY + 58}`} stroke={AMBERL} strokeWidth={9} />
          <path d={`M ${crestX + crestW} ${crestY + 84} L 1080 ${crestY + 142}`} stroke={AMBERL} strokeWidth={9} />
          <path d={`M ${crestX + crestW - 8} ${crestY + 20} C 780 ${crestY + 30}, 950 ${crestY + 78}, 1080 ${crestY + 104}`} stroke={WATERC} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d={`M 990 ${crestY + 190} l 0 90 M 974 ${crestY + 256} l 16 22 l 16 -22`} stroke={WATERC} strokeWidth={8} fill="none" />
          <text x={800} y={crestY - 34} textAnchor="middle" fill={AMBER} fontFamily={mono} fontSize={40} letterSpacing={3}>SPILLWAY</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 5 ---------- */
const Scene5 = ({dur}: {dur: number}) => {
  const f = useCurrentFrame();
  const wallH = rng(f, 10, 60, 320, 540);
  const pressure = rng(f, 72, dur - 45, 0, 1);
  const snap = rng(f, dur - 70, dur - 10, 0, 1);
  const wallX = 600;
  const wallW = 54;
  const wallTop = GROUND - wallH;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
        <Bedrock />
        <rect x={0} y={wallTop} width={wallX} height={GROUND - wallTop} fill={WATER} opacity={0.55} />
        <Wave y={wallTop} f={f} speed={8} amp={10} color={WATERC} width={7} />
        <g transform={`translate(${-snap * 26} ${snap * 30}) rotate(${-snap * 6} ${wallX} ${GROUND})`}>
          <rect x={wallX - wallW} y={wallTop} width={wallW} height={wallH} fill={ROCK} stroke={ROCKD} strokeWidth={4} />
        </g>
        <g transform={`translate(${snap * 26} ${snap * 30}) rotate(${snap * 6} ${wallX + wallW} ${GROUND})`}>
          <rect x={wallX} y={wallTop} width={wallW} height={wallH} fill={ROCK} stroke={ROCKD} strokeWidth={4} />
        </g>
        <g opacity={pressure}>
          <path d={`M ${wallX - wallW} ${GROUND} L ${wallX - wallW} ${wallTop} L ${wallX - 360} ${GROUND} Z`} fill={AMBER} opacity={0.7} />
          {[0.3, 0.55, 0.8, 1].map((t, i) => (
            <path key={i} d={`M ${wallX - 350} ${GROUND - wallH * t} l 200 0`} stroke={AMBERL} strokeWidth={5} strokeDasharray="4 10" />
          ))}
          {[0.3, 0.55, 0.8, 1].map((t, i) => (
            <path key={i} d={`M ${wallX - 150} ${GROUND - wallH * t} l 30 0 M ${wallX - 134} ${GROUND - wallH * t - 14} l 16 14 l -16 14`} stroke={AMBERL} strokeWidth={7} fill="none" />
          ))}
          <rect x={244} y={832} width={196} height={58} rx={10} fill="#03060C" opacity={0.72} />
          <text x={342} y={872} textAnchor="middle" fill={AMBERL} fontFamily={mono} fontSize={34}>p = ρgh</text>
        </g>
        <text x={540} y={520} textAnchor="middle" fill={AMBER} fontFamily={mono} fontSize={42} letterSpacing={2} opacity={rng(f, 80, 110, 0, 1)}>PRESSURE GROWS WITH DEPTH</text>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- SCENE 6 ---------- */
const Scene6 = ({dur}: {dur: number}) => {
  const f = useCurrentFrame();
  const dam = rng(f, 6, 44, 0, 1);
  const power = rng(f, 72, dur - 45, 0, 1);
  const wheel = f * 9 * power;
  const lights = rng(f, dur - 140, dur - 70, 0, 1);
  const damTopY = 600;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
        <Bedrock />
        <rect x={0} y={700} width={520} height={GROUND - 700} fill={WATER} opacity={0.5} />
        <Wave y={700} f={f} speed={8} amp={10} color={WATERC} width={7} />
        <path d={`M 470 ${damTopY} L 590 ${damTopY} L 760 ${GROUND} L 400 ${GROUND} Z`} fill={ROCK} stroke={FROST} strokeWidth={5} opacity={dam} />
        <path d={`M 400 780 L 400 ${GROUND} L 545 ${GROUND} Z`} fill={AMBER} opacity={0.4 * dam} />
        <text x={300} y={660} textAnchor="middle" fill={AMBERL} fontFamily={mono} fontSize={32} letterSpacing={2} opacity={dam}>THICK BASE · THIN TOP</text>
        <g opacity={power}>
          <rect x={560} y={1106} width={400} height={34} fill={ROCKD} stroke={FROST} strokeWidth={3} />
          <rect x={612} y={1086} width={20} height={74} fill={AMBER} />
          <path d="M 950 1123 Q 912 1258 800 1274" stroke={WATERC} strokeWidth={20} fill="none" strokeLinecap="round" />
        </g>
        <g opacity={power}>
          <g transform={`rotate(${wheel} 720 1330)`}>
            <circle cx={720} cy={1330} r={112} fill="none" stroke={BLUE} strokeWidth={10} />
            {Array.from({length: 12}).map((_, i) => (
              <line key={i} x1={720} y1={1330} x2={720 + 106 * Math.cos((i / 12) * Math.PI * 2)} y2={1330 + 106 * Math.sin((i / 12) * Math.PI * 2)} stroke={BLUE} strokeWidth={6} />
            ))}
            <circle cx={720} cy={1330} r={20} fill={AMBER} />
          </g>
          <rect x={906} y={1278} width={86} height={108} rx={12} fill={DEEP} stroke={FROST} strokeWidth={3} />
          <text x={949} y={1342} textAnchor="middle" fill={FROST} fontFamily={mono} fontSize={22}>GEN</text>
        </g>
        <g opacity={lights}>
          <text x={270} y={1470} textAnchor="middle" fill={AMBER} fontFamily={mono} fontSize={36} letterSpacing={2}>THE VILLAGE GETS LIGHT</text>
          {[190, 460, 730].map((x, i) => (
            <g key={i}>
              <rect x={x} y={1740} width={120} height={110} fill={ROCKD} stroke={FROST} strokeWidth={3} />
              <path d={`M ${x - 14} 1740 L ${x + 60} 1688 L ${x + 134} 1740 Z`} fill={ROCKD} stroke={FROST} strokeWidth={3} />
              {[0, 1].map((r) => [0, 1].map((c) => (
                <rect key={`${r}${c}`} x={x + 22 + c * 46} y={1780 + r * 46} width={30} height={30} fill={AMBERL} />
              )))}
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- sound design ---------- */
const SoundBed = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <>
      <Audio
        src={staticFile("bed.wav")}
        volume={(f) => {
          const fin = interpolate(f, [0, 40], [0, 0.11], clamp);
          const fout = interpolate(f, [durationInFrames - 70, durationInFrames - 6], [0.11, 0], clamp);
          return Math.min(fin, fout);
        }}
      />
      <Audio
        src={staticFile("water.wav")}
        loop
        volume={(f) => interpolate(f, [0, 50, durationInFrames - 80, durationInFrames - 10], [0, 0.06, 0.06, 0], clamp)}
      />
    </>
  );
};

const Sfx = () => {
  const whooshes = S.slice(1).map((at, i) => (
    <Sequence key={`w${i}`} from={at} durationInFrames={22}>
      <Audio src={staticFile("whoosh.wav")} volume={0.22} />
    </Sequence>
  ));
  const booms = [
    {at: 78, v: 0.28},
    {at: S[2] + 34, v: 0.34},
    {at: S[4] + B[4] - 52, v: 0.34},
    {at: S[5] + B[5] - 104, v: 0.30},
  ].map((b, i) => (
    <Sequence key={`b${i}`} from={b.at} durationInFrames={30}>
      <Audio src={staticFile("boom.wav")} volume={b.v} />
    </Sequence>
  ));
  return <>{whooshes}{booms}</>;
};

/* ---------- composition ---------- */
export const DamExplainV2: React.FC = () => {
  const scenes = [
    {from: S[0], dur: B[0], beat: "beat1", C: Scene1, cap: "STONES DON'T STOP WATER", accent: ["STOP"], capStart: 84},
    {from: S[1], dur: B[1], beat: "beat2", C: Scene2, cap: "CLAY SEALS IT — A LAKE GROWS", accent: ["SEALS"], capStart: 10},
    {from: S[2], dur: B[2], beat: "beat3", C: Scene3, cap: "IT OVERFLOWS", accent: ["OVERFLOWS"], capStart: 10},
    {from: S[3], dur: B[3], beat: "beat4", C: Scene4, cap: "CUT A SPILLWAY — WATER GOES AROUND", accent: ["SPILLWAY"], capStart: 10},
    {from: S[4], dur: B[4], beat: "beat5", C: Scene5, cap: "TALLER WALL → IT CRACKS AT THE BASE", accent: ["CRACKS"], capStart: 10},
    {from: S[5], dur: B[5], beat: "beat6", C: Scene6, cap: "GRAVITY DAM → TURBINE → POWER", accent: ["POWER"], capStart: 10},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0}}>
          <defs>
            <radialGradient id="bg2" cx="0.5" cy="0.35" r="0.8">
              <stop offset="0" stopColor="#0E1A30" />
              <stop offset="0.6" stopColor="#080D16" />
              <stop offset="1" stopColor="#04060C" />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#bg2)" />
          <g stroke="#16233C" strokeWidth={2} opacity={0.5}>
            <line x1={0} y1={480} x2={1080} y2={480} />
            <line x1={0} y1={960} x2={1080} y2={960} />
            <line x1={0} y1={1440} x2={1080} y2={1440} />
            <line x1={360} y1={0} x2={360} y2={1920} />
            <line x1={720} y1={0} x2={720} y2={1920} />
          </g>
        </svg>
      </AbsoluteFill>

      <Atmosphere />

      {scenes.map(({from, dur, beat, C}) => (
        <Sequence key={beat} from={from} durationInFrames={dur}>
          <SceneWrap dur={dur}>
            <C dur={dur} />
          </SceneWrap>
          <Audio src={staticFile(`dam/${beat}.mp3`)} />
        </Sequence>
      ))}

      <Dust />
      <BottomScrim />
      <Vignette />

      {/* captions sit above every scrim so they stay bright */}
      {scenes.map(({from, dur, beat, cap, accent, capStart}) => (
        <Sequence key={`cap-${beat}`} from={from} durationInFrames={dur}>
          <Kinetic text={cap} start={capStart} end={dur - 12} accent={accent} />
        </Sequence>
      ))}

      <Sequence from={0} durationInFrames={88}>
        <HookTitle />
      </Sequence>

      <Watermark />
      <BeatCounter />
      {S.slice(1).map((at, i) => <SceneFlash key={i} at={at} />)}
      <EndCard />
      <ProgressBar />

      <SoundBed />
      <Sfx />
    </AbsoluteFill>
  );
};
