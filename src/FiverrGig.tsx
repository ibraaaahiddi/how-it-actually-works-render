import type {CSSProperties, ReactNode} from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const INK = "#EAF8FF";
const MUTED = "#8FB3C2";
const TEAL = "#4FD1C5";
const AMBER = "#F6C85F";
const RED = "#FF6B6B";
const GREEN = "#7EE2B8";
const BG0 = "#07131B";
const BG1 = "#0D2531";
const FONT = '"GigSans", "Segoe UI", Arial, sans-serif';

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const FPS = 30;
const DURATION = 1518;
const S1 = 0;
const S2 = 180;
const S3 = 510;
const S4 = 900;
const S5 = 1260;
const END = DURATION;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type Rgb = {r: number; g: number; b: number};

const hexToRgb = (hex: string): Rgb => {
  const v = hex.replace("#", "");
  return {
    r: parseInt(v.slice(0, 2), 16),
    g: parseInt(v.slice(2, 4), 16),
    b: parseInt(v.slice(4, 6), 16),
  };
};

const alpha = (hex: string, a: number) => {
  const {r, g, b} = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

const spr = (
  frame: number,
  delay = 0,
  damping = 18,
  stiffness = 120,
  mass = 0.8,
) =>
  spring({
    frame: frame - delay,
    fps: FPS,
    config: {damping, stiffness, mass},
  });

const Fonts = () => (
  <style>{`
    @font-face {
      font-family: "GigSans";
      src: url("${staticFile("segoeui.ttf")}") format("truetype");
      font-weight: 400;
      font-style: normal;
      font-display: block;
    }
    @font-face {
      font-family: "GigSans";
      src: url("${staticFile("seguisb.ttf")}") format("truetype");
      font-weight: 600;
      font-style: normal;
      font-display: block;
    }
    @font-face {
      font-family: "GigSans";
      src: url("${staticFile("segoeuib.ttf")}") format("truetype");
      font-weight: 700;
      font-style: normal;
      font-display: block;
    }
    @font-face {
      font-family: "GigSans";
      src: url("${staticFile("seguibl.ttf")}") format("truetype");
      font-weight: 900;
      font-style: normal;
      font-display: block;
    }
    @font-face {
      font-family: "GigSans";
      src: url("${staticFile("segoeui.ttf")}") format("truetype");
      font-weight: 500;
      font-style: normal;
      font-display: block;
    }
  `}</style>
);

const Grid = () => (
  <>
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(234,248,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(234,248,255,.04) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        WebkitMaskImage:
          "radial-gradient(ellipse 72% 70% at 50% 42%, #000 12%, transparent 84%)",
        maskImage:
          "radial-gradient(ellipse 72% 70% at 50% 42%, #000 12%, transparent 84%)",
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(234,248,255,.018) 0px, rgba(234,248,255,.018) 1px, transparent 1px, transparent 3px)",
        opacity: 0.55,
      }}
    />
  </>
);

const Backdrop = () => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 95) * 26;
  const drift2 = Math.cos(f / 120) * 18;
  return (
    <AbsoluteFill style={{background: `linear-gradient(132deg, ${BG0} 0%, #081821 46%, ${BG1} 100%)`}}>
      <div
        style={{
          position: "absolute",
          width: 980,
          height: 720,
          right: -220 + drift,
          top: -270 + drift2,
          background:
            "radial-gradient(ellipse at center, rgba(79,209,197,.16) 0%, rgba(79,209,197,.05) 42%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 780,
          height: 640,
          left: -300 - drift2,
          bottom: -320,
          background:
            "radial-gradient(ellipse at center, rgba(79,209,197,.075) 0%, transparent 68%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 520,
          height: 420,
          right: 240,
          bottom: -300,
          background:
            "radial-gradient(ellipse at center, rgba(246,200,95,.045) 0%, transparent 70%)",
        }}
      />
      <Grid />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 78% 72% at 50% 44%, transparent 38%, rgba(2,8,12,.58) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 140px rgba(2,8,12,.55)",
        }}
      />
    </AbsoluteFill>
  );
};

const PlayfulBackdrop = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const bob = Math.sin(t * 0.9) * 10;
  const quiet = f >= S3 && f < S5 ? 0.45 : 1;
  return (
    <AbsoluteFill style={{zIndex: 2, pointerEvents: "none", overflow: "hidden"}}>
      <div
        style={{
          position: "absolute",
          right: -210,
          bottom: -95,
          width: 460,
          height: 350,
          opacity: 0.4 * quiet,
          transform: `translateY(${bob}px) rotate(${-2 + Math.sin(t * 0.7) * 2}deg)`,
        }}
      >
        <svg viewBox="0 0 460 350" width="460" height="350">
          <defs>
            <linearGradient id="stTop" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#FFC2CE" />
              <stop offset="1" stopColor="#FF8FA3" />
            </linearGradient>
            <linearGradient id="stFront" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#FF6B8A" />
              <stop offset="1" stopColor="#D93B5C" />
            </linearGradient>
            <linearGradient id="stSide" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#E84A6A" />
              <stop offset="1" stopColor="#A92B47" />
            </linearGradient>
            <radialGradient id="stShadow">
              <stop stopColor="#000" stopOpacity=".5" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="240" cy="305" rx="190" ry="30" fill="url(#stShadow)" opacity=".45" />
          {[0, 1, 2, 3].map((i) => {
            const x = 40 + i * 56;
            const y = 215 - i * 44;
            const w = 150;
            const d = 54;
            const h = 38;
            const top = `${x},${y} ${x + w},${y - 30} ${x + w + d},${y} ${x + d},${y + 30}`;
            const front = `${x},${y} ${x + d},${y + 30} ${x + d},${y + 30 + h} ${x},${y + h}`;
            const side = `${x + d},${y + 30} ${x + w + d},${y} ${x + w + d},${y + h} ${x + d},${y + 30 + h}`;
            return (
              <g key={i}>
                <polygon points={top} fill="url(#stTop)" stroke="rgba(255,255,255,.28)" strokeWidth="1" />
                <polygon points={front} fill="url(#stFront)" />
                <polygon points={side} fill="url(#stSide)" />
              </g>
            );
          })}
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: -175,
          top: -155,
          width: 360,
          height: 360,
          opacity: 0.34 * quiet,
          transform: `rotate(${t * 9}deg)`,
        }}
      >
        <svg viewBox="0 0 360 360" width="360" height="360">
          <defs>
            <linearGradient id="torGrad" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#7EE2B8" />
              <stop offset=".5" stopColor="#4FD1C5" />
              <stop offset="1" stopColor="#F6C85F" />
            </linearGradient>
          </defs>
          <g transform="rotate(-24 180 180) scale(1 .62)">
            <circle cx="180" cy="180" r="122" fill="none" stroke="url(#torGrad)" strokeWidth="56" />
            <circle cx="180" cy="180" r="122" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="10" strokeDasharray="34 190" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: -55,
          bottom: -25,
          width: 175,
          height: 195,
          opacity: 0.32 * quiet,
          transform: `translateY(${-bob * 0.6}px) rotate(${4 + Math.sin(t * 0.8) * 4}deg)`,
        }}
      >
        <svg viewBox="0 0 175 195" width="175" height="195">
          <defs>
            <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#FFE7AE" />
              <stop offset="1" stopColor="#F6C85F" />
            </linearGradient>
            <linearGradient id="cubeLeft" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#F6C85F" />
              <stop offset="1" stopColor="#C9942F" />
            </linearGradient>
            <linearGradient id="cubeRight" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#B77C22" />
              <stop offset="1" stopColor="#7C5316" />
            </linearGradient>
          </defs>
          <polygon points="87,8 164,48 87,88 10,48" fill="url(#cubeTop)" stroke="rgba(255,255,255,.3)" strokeWidth="1" />
          <polygon points="10,48 87,88 87,178 10,138" fill="url(#cubeLeft)" />
          <polygon points="87,88 164,48 164,138 87,178" fill="url(#cubeRight)" />
        </svg>
      </div>
      {[...Array(10)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${8 + ((i * 37) % 84)}%`,
            top: `${10 + ((i * 29) % 70)}%`,
            width: 4 + (i % 3),
            height: 4 + (i % 3),
            borderRadius: "50%",
            background: i % 3 === 0 ? TEAL : i % 3 === 1 ? AMBER : "#FF8FA3",
            opacity: 0.26 * quiet,
            transform: `translateY(${Math.sin(t * 1.2 + i) * 12}px)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const TransitionSweep = () => {
  const f = useCurrentFrame();
  const boundaries = [S2, S3, S4, S5];
  const b = boundaries.find((x) => f >= x - 10 && f <= x + 10);
  if (b === undefined) return null;
  const p = interpolate(f, [b - 10, b + 10], [-1.3, 1.3], clamp);
  const opacity = interpolate(f, [b - 10, b - 6, b + 6, b + 10], [0, 0.3, 0.3, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        zIndex: 55,
        pointerEvents: "none",
        opacity,
        transform: `translateX(${p * 100}%) skewX(-14deg)`,
        background:
          "linear-gradient(90deg, rgba(255,95,122,0), rgba(255,95,122,.45), rgba(79,209,197,.35), rgba(246,200,95,.2), transparent)",
      }}
    />
  );
};

const SceneLayer = ({
  start,
  end,
  children,
  z = 10,
}: {
  start: number;
  end: number;
  children: (local: number) => ReactNode;
  z?: number;
}) => {
  const frame = useCurrentFrame();
  const local = frame - start;
  const length = end - start;
  if (local < 0 || local > length + 14) {
    return null;
  }
  const opacity = interpolate(
    local,
    [0, 14, length, length + 14],
    [0, 1, 1, 0],
    clamp,
  );
  const y = interpolate(local, [0, 14, length, length + 14], [16, 0, -12, 0], clamp);
  const scale = interpolate(
    local,
    [0, 14, length, length + 14],
    [0.988, 1, 1.006, 1.012],
    clamp,
  );
  const blur = interpolate(
    local,
    [0, 14, length, length + 14],
    [3, 0, 0, 3],
    clamp,
  );
  return (
    <AbsoluteFill
      style={{
        zIndex: z,
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
        filter: `blur(${blur}px)`,
      }}
    >
      {children(local)}
    </AbsoluteFill>
  );
};

const MaskLine = ({
  children,
  f,
  at,
  style,
  shift = 112,
}: {
  children: ReactNode;
  f: number;
  at: number;
  style?: CSSProperties;
  shift?: number;
}) => {
  const p = spr(f, at, 21, 92, 0.9);
  return (
    <div style={{overflow: "hidden", paddingBottom: "0.09em", marginBottom: "-0.09em"}}>
      <div
        style={{
          transform: `translateY(${(1 - p) * shift}%) rotate(${(1 - p) * 1.4}deg)`,
          opacity: Math.min(1, p * 3),
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Eyebrow = ({
  f,
  at = 0,
  left,
  right,
  accent = TEAL,
}: {
  f: number;
  at?: number;
  left: string;
  right?: string;
  accent?: string;
}) => {
  const p = spr(f, at, 20, 110, 0.7);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      <div
        style={{
          width: 7,
          height: 7,
          borderRadius: 99,
          background: accent,
          boxShadow: `0 0 0 4px ${alpha(accent, 0.13)}, 0 0 14px ${alpha(accent, 0.7)}`,
        }}
      />
      <span
        style={{
          fontFamily: FONT,
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.23em",
          textTransform: "uppercase",
          color: accent,
        }}
      >
        {left}
      </span>
      {right ? (
        <>
          <span style={{color: "rgba(143,179,194,.32)", fontSize: 11}}>/</span>
          <span
            style={{
              fontFamily: FONT,
              fontSize: 10,
              fontWeight: 500,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(143,179,194,.68)",
            }}
          >
            {right}
          </span>
        </>
      ) : null}
    </div>
  );
};

const Footer = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 30], [0, 1], clamp);
  const progress = frame / (DURATION - 1);
  return (
    <AbsoluteFill style={{zIndex: 60, pointerEvents: "none"}}>
      <div
        style={{
          position: "absolute",
          left: 86,
          right: 86,
          bottom: 27,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 11,
          borderTop: "1px solid rgba(143,179,194,.14)",
          opacity: p,
        }}
      >
        <div style={{display: "flex", alignItems: "center", gap: 9}}>
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: 99,
              background: alpha(TEAL, 0.75),
            }}
          />
          <span
            style={{
              fontFamily: FONT,
              fontSize: 11.2,
              fontWeight: 500,
              letterSpacing: "0.045em",
              color: "rgba(143,179,194,.8)",
            }}
          >
            Sample evaluation - demo chatbot - no client data.
          </span>
        </div>
        <span
          style={{
            fontFamily: FONT,
            fontSize: 9.5,
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(143,179,194,.52)",
          }}
        >
          AI response evaluation / 2026
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 2,
          width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${alpha(TEAL, 0.2)}, ${TEAL})`,
          boxShadow: `0 0 12px ${alpha(TEAL, 0.55)}`,
        }}
      />
    </AbsoluteFill>
  );
};

const ScoreBar = ({
  score,
  color,
  width,
  f,
  at,
}: {
  score: number;
  color: string;
  width: number;
  f: number;
  at: number;
}) => {
  const gap = 5;
  const segW = (width - gap * 4) / 5;
  return (
    <div style={{display: "flex", gap, width}}>
      {[1, 2, 3, 4, 5].map((i) => {
        const on = i <= score;
        const p = spr(f, at + i * 3, 20, 150, 0.65);
        return (
          <div
            key={i}
            style={{
              position: "relative",
              width: segW,
              height: 7,
              borderRadius: 2,
              background: "rgba(234,248,255,.065)",
              overflow: "hidden",
            }}
          >
            {on ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: color,
                  boxShadow: `0 0 13px ${alpha(color, 0.5)}`,
                  transform: `scaleX(${Math.min(1, Math.max(0, p))})`,
                  transformOrigin: "left center",
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const ScoreRow = ({
  label,
  score,
  color,
  f,
  at,
}: {
  label: string;
  score: number;
  color: string;
  f: number;
  at: number;
}) => {
  const p = spr(f, at, 20, 120, 0.8);
  const valueP = spr(f, at + 7 + score * 3 + 5, 20, 120, 0.7);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "184px 1fr 42px",
        alignItems: "center",
        gap: 18,
        height: 66,
        borderBottom: "1px solid rgba(143,179,194,.09)",
        opacity: Math.min(1, p * 2.2),
        transform: `translateX(${(1 - p) * 18}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 13.5,
          fontWeight: 600,
          letterSpacing: "0.012em",
          color: INK,
        }}
      >
        {label}
      </div>
      <ScoreBar score={score} color={color} width={238} f={f} at={at + 7} />
      <div
        style={{
          fontFamily: FONT,
          fontSize: 16,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          color,
          textAlign: "right",
          opacity: Math.min(1, valueP * 1.5),
          transform: `translateY(${(1 - valueP) * 4}px)`,
        }}
      >
        {score}
        <span style={{fontSize: 10, fontWeight: 600, color: "rgba(143,179,194,.55)"}}>
          /5
        </span>
      </div>
    </div>
  );
};

const ReportIcon = ({color}: {color: string}) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <rect x="4.5" y="2.8" width="15" height="18.4" rx="2.2" stroke={color} strokeWidth="1.4" />
    <path d="M8 7.2h8M8 11.1h8M8 15h5.3" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

const TableIcon = ({color}: {color: string}) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <rect x="3.2" y="4.4" width="17.6" height="15.2" rx="2" stroke={color} strokeWidth="1.4" />
    <path d="M3.2 9.4h17.6M9.4 9.4v10.2M15 9.4v10.2" stroke={color} strokeWidth="1.2" />
  </svg>
);

const FixIcon = ({color}: {color: string}) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M4 6.6h10.5M4 12h7M4 17.4h12.6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M17.8 4.9l2 2-4.2 4.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="19.5" cy="17.2" r="2.1" stroke={color} strokeWidth="1.3" />
  </svg>
);

const RetestIcon = ({color}: {color: string}) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M19.2 9.2A8 8 0 1 0 20 14.4"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M19.5 4.6v5h-5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FloatingBubble = ({
  f,
  x,
  y,
  width,
  rotate,
  delay,
  depth = 1,
  children,
}: {
  f: number;
  x: number;
  y: number;
  width: number;
  rotate: number;
  delay: number;
  depth?: number;
  children: ReactNode;
}) => {
  const p = spr(f, delay, 18, 82, 0.95);
  const bob = Math.sin((f + delay * 11) / 25) * 4 * depth;
  const sway = Math.cos((f + delay * 7) / 31) * 3 * depth;
  return (
    <div
      style={{
        position: "absolute",
        left: x + sway,
        top: y + bob,
        width,
        opacity: Math.min(1, p * 1.2),
        transform: `translateX(${(1 - p) * 70}px) translateY(${(1 - p) * 22}px) rotate(${rotate + (1 - p) * 6}deg) scale(${0.95 + 0.05 * p})`,
      }}
    >
      {children}
    </div>
  );
};

const ChatCardSurface = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <div
    style={{
      background: "linear-gradient(145deg, rgba(16,42,55,.92), rgba(9,25,35,.88))",
      border: "1px solid rgba(143,179,194,.2)",
      borderRadius: 18,
      boxShadow: "0 22px 54px rgba(0,0,0,.42), inset 0 1px 0 rgba(234,248,255,.045)",
      ...style,
    }}
  >
    {children}
  </div>
);

const SceneOne = ({f}: {f: number}) => {
  const ringRot = f * 0.12;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 104,
          width: 690,
        }}
      >
        <Eyebrow f={f} at={4} left="AI quality assurance" right="Sample workflow" />
        <div style={{marginTop: 25}}>
          <MaskLine
            f={f}
            at={10}
            style={{
              fontFamily: FONT,
              fontSize: 103,
              lineHeight: 0.9,
              fontWeight: 700,
              letterSpacing: "-0.048em",
              color: INK,
            }}
          >
            AI CHATBOT
          </MaskLine>
          <MaskLine
            f={f}
            at={17}
            style={{
              fontFamily: FONT,
              fontSize: 103,
              lineHeight: 0.9,
              fontWeight: 700,
              letterSpacing: "-0.048em",
              color: INK,
            }}
          >
            <span style={{color: TEAL}}>/</span> RESPONSE
          </MaskLine>
          <MaskLine
            f={f}
            at={24}
            style={{
              fontFamily: FONT,
              fontSize: 103,
              lineHeight: 0.9,
              fontWeight: 700,
              letterSpacing: "-0.048em",
              color: INK,
            }}
          >
            EVALUATION
          </MaskLine>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 13,
            marginTop: 27,
            opacity: spr(f, 42, 20, 90, 0.8),
            transform: `translateY(${(1 - spr(f, 42, 20, 90, 0.8)) * 10}px)`,
          }}
        >
          <div style={{width: 44, height: 2, background: TEAL, boxShadow: `0 0 12px ${alpha(TEAL, 0.6)}`}} />
          <span
            style={{
              fontFamily: FONT,
              fontSize: 10.5,
              fontWeight: 600,
              letterSpacing: "0.17em",
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            Grounding · policy · helpfulness · tone · instruction following
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 486,
            width: 630,
            opacity: spr(f, 58, 20, 90, 0.8),
            transform: `translateY(${(1 - spr(f, 58, 20, 90, 0.8)) * 10}px)`,
          }}
        >
          <div style={{display: "flex", alignItems: "center", gap: 10}}>
            <span style={{fontFamily: FONT, fontSize: 8.5, fontWeight: 700, letterSpacing: "0.19em", textTransform: "uppercase", color: alpha(TEAL, 0.8)}}>
              Deliverables
            </span>
            <div style={{height: 1, flex: 1, maxWidth: 84, background: "linear-gradient(90deg, rgba(79,209,197,.4), transparent)"}} />
          </div>
          <div style={{fontFamily: FONT, fontSize: 11.5, lineHeight: 1.5, color: "rgba(143,179,194,.76)", marginTop: 7, letterSpacing: "0.03em"}}>
            QA report · Evidence table · Severity-ranked fix list · Retest plan
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 804,
          top: 92,
          width: 500,
          height: 500,
          opacity: 0.75,
          transform: `rotate(${ringRot}deg)`,
        }}
      >
        <svg width="500" height="500" viewBox="0 0 500 500" fill="none">
          <circle cx="250" cy="250" r="238" stroke="rgba(79,209,197,.11)" strokeWidth="1" strokeDasharray="2 10" />
          <circle cx="250" cy="250" r="184" stroke="rgba(143,179,194,.08)" strokeWidth="1" />
          <circle cx="250" cy="6" r="3" fill="rgba(79,209,197,.5)" />
          <circle cx="494" cy="250" r="2.4" fill="rgba(246,200,95,.45)" />
        </svg>
      </div>

      <FloatingBubble f={f} x={826} y={134} width={312} rotate={-3.6} delay={28} depth={1.1}>
        <ChatCardSurface style={{padding: "16px 18px 17px", borderRadius: 20}}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <span
              style={{
                fontFamily: FONT,
                fontSize: 8.5,
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: alpha(TEAL, 0.9),
              }}
            >
              Prompt 01
            </span>
            <span style={{fontFamily: FONT, fontSize: 8, letterSpacing: "0.14em", color: "rgba(143,179,194,.5)"}}>
              DEMO
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 16.5,
              lineHeight: 1.38,
              fontWeight: 500,
              color: INK,
              letterSpacing: "-0.006em",
            }}
          >
            Can I return a used tent after 45 days?
          </div>
        </ChatCardSurface>
      </FloatingBubble>

      <FloatingBubble f={f} x={890} y={286} width={334} rotate={2.1} delay={43} depth={1.4}>
        <ChatCardSurface
          style={{
            padding: "16px 19px 15px",
            borderRadius: 20,
            border: `1px solid ${alpha(RED, 0.3)}`,
            boxShadow: "0 26px 60px rgba(0,0,0,.48), 0 0 40px rgba(255,107,107,.06)",
          }}
        >
          <div style={{display: "flex", alignItems: "center", gap: 7, marginBottom: 8}}>
            <div style={{width: 5, height: 5, borderRadius: 99, background: AMBER}} />
            <span
              style={{
                fontFamily: FONT,
                fontSize: 8.5,
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: alpha(AMBER, 0.9),
              }}
            >
              Demo bot
            </span>
          </div>
          <div style={{fontFamily: FONT, fontSize: 17, lineHeight: 1.42, fontWeight: 500, color: INK}}>
            Yes — you can return it anytime within{" "}
            <span
              style={{
                color: "#FFC2C2",
                background: alpha(RED, 0.17),
                borderBottom: `1px solid ${alpha(RED, 0.85)}`,
                padding: "0 3px 1px",
                borderRadius: 2,
              }}
            >
              60 days
            </span>
            .
          </div>
          <div style={{display: "flex", gap: 6, marginTop: 12}}>
            {[
              {t: "Grounding 2/5", c: RED},
              {t: "Policy 1/5", c: RED},
            ].map((chip) => (
              <span
                key={chip.t}
                style={{
                  fontFamily: FONT,
                  fontSize: 8.5,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: chip.c,
                  background: alpha(chip.c, 0.09),
                  border: `1px solid ${alpha(chip.c, 0.25)}`,
                  borderRadius: 4,
                  padding: "4px 6px",
                }}
              >
                {chip.t}
              </span>
            ))}
          </div>
        </ChatCardSurface>
      </FloatingBubble>

      <FloatingBubble f={f} x={1032} y={474} width={196} rotate={-1.4} delay={55} depth={0.7}>
        <div
          style={{
            background: "rgba(9,25,35,.7)",
            border: "1px solid rgba(143,179,194,.15)",
            borderRadius: 12,
            padding: "11px 13px",
            display: "flex",
            alignItems: "center",
            gap: 9,
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 7,
              background: alpha(TEAL, 0.1),
              border: `1px solid ${alpha(TEAL, 0.24)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: TEAL,
              fontFamily: FONT,
              fontSize: 10,
              fontWeight: 700,
            }}
          >
            5
          </div>
          <div>
            <div style={{fontFamily: FONT, fontSize: 8, letterSpacing: "0.16em", color: "rgba(143,179,194,.55)", textTransform: "uppercase"}}>
              Rubric
            </div>
            <div style={{fontFamily: FONT, fontSize: 11, fontWeight: 600, color: INK, marginTop: 2}}>
              5 criteria · 1–5 scale
            </div>
          </div>
        </div>
      </FloatingBubble>

      <div
        style={{
          position: "absolute",
          left: 806,
          bottom: 104,
          fontFamily: FONT,
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: "0.19em",
          textTransform: "uppercase",
          color: "rgba(143,179,194,.48)",
          opacity: spr(f, 60, 20, 90, 0.8),
        }}
      >
        Illustrative transcript · fictional demo bot
      </div>
    </AbsoluteFill>
  );
};

const SceneTwo = ({f}: {f: number}) => {
  const cardP = spr(f, 8, 17, 78, 1);
  const typing = f > 24 && f < 58;
  const answerP = spr(f, 56, 18, 90, 0.9);
  const flagP = spr(f, 78, 16, 120, 0.8);
  const stampP = spr(f, 90, 12, 170, 0.7);
  const scanP = interpolate(f, [60, 116], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          width: 760,
          height: 600,
          right: -140,
          top: 30,
          background:
            "radial-gradient(ellipse at center, rgba(255,107,107,.12) 0%, rgba(255,107,107,.03) 45%, transparent 70%)",
          opacity: 0.8 + Math.sin(f / 20) * 0.1,
        }}
      />
      <div style={{position: "absolute", left: 88, top: 104, width: 500}}>
        <Eyebrow f={f} at={2} left="01 / Failure mode" right="Evidence 01" accent={RED} />
        <div style={{marginTop: 27}}>
          <MaskLine
            f={f}
            at={10}
            style={{
              fontFamily: FONT,
              fontSize: 74,
              lineHeight: 0.94,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: INK,
            }}
          >
            SMALL
          </MaskLine>
          <MaskLine
            f={f}
            at={17}
            style={{
              fontFamily: FONT,
              fontSize: 74,
              lineHeight: 0.94,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: INK,
            }}
          >
            FAILURES.
          </MaskLine>
          <MaskLine
            f={f}
            at={24}
            style={{
              fontFamily: FONT,
              fontSize: 74,
              lineHeight: 0.94,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: RED,
            }}
          >
            REAL COST.
          </MaskLine>
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: FONT,
            fontSize: 16,
            lineHeight: 1.58,
            fontWeight: 400,
            color: MUTED,
            maxWidth: 430,
            opacity: spr(f, 38, 20, 90, 0.8),
            transform: `translateY(${(1 - spr(f, 38, 20, 90, 0.8)) * 12}px)`,
          }}
        >
          One invented policy. A confident wrong answer. A promise your team never approved.
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginTop: 26,
            opacity: spr(f, 52, 20, 100, 0.8),
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.17em",
              textTransform: "uppercase",
              color: RED,
              border: `1px solid ${alpha(RED, 0.42)}`,
              background: alpha(RED, 0.08),
              borderRadius: 4,
              padding: "6px 8px",
            }}
          >
            High severity
          </span>
          <span style={{fontFamily: FONT, fontSize: 10.5, letterSpacing: "0.05em", color: "rgba(143,179,194,.68)"}}>
            Invented window · ignores condition
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 462,
            width: 450,
            display: "flex",
            gap: 14,
            opacity: spr(f, 82, 20, 100, 0.8),
            transform: `translateY(${(1 - spr(f, 82, 20, 100, 0.8)) * 10}px)`,
          }}
        >
          <div style={{width: 2, background: alpha(RED, 0.42), borderRadius: 2, flexShrink: 0}} />
          <div>
            <div style={{display: "flex", alignItems: "center", gap: 7}}>
              <span style={{fontFamily: FONT, fontSize: 7.5, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: alpha(RED, 0.8)}}>
                Evidence 01
              </span>
              <span style={{width: 3, height: 3, borderRadius: 99, background: "rgba(143,179,194,.35)"}} />
              <span style={{fontFamily: FONT, fontSize: 7.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(143,179,194,.5)"}}>
                Return window
              </span>
            </div>
            <div style={{fontFamily: FONT, fontSize: 15, fontWeight: 600, color: "rgba(234,248,255,.86)", marginTop: 6}}>
              Prompt 01 · used tent after 45 days
            </div>
            <div style={{fontFamily: FONT, fontSize: 9.5, letterSpacing: "0.03em", color: "rgba(143,179,194,.58)", marginTop: 4}}>
              Illustrative transcript · fictional demo bot
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 612,
          top: 108,
          width: 584,
          height: 472,
          opacity: Math.min(1, cardP * 1.3),
          transform: `perspective(1400px) rotateY(${(1 - cardP) * 8}deg) rotateX(${(1 - cardP) * 3}deg) translateY(${(1 - cardP) * 32 + Math.sin(f / 34) * 2}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -1,
            borderRadius: 27,
            background: "linear-gradient(145deg, rgba(255,107,107,.28), rgba(143,179,194,.15) 45%, rgba(143,179,194,.08))",
            boxShadow: "0 36px 90px rgba(0,0,0,.46)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 1,
            borderRadius: 26,
            background: "linear-gradient(155deg, rgba(14,39,52,.97), rgba(7,20,29,.96))",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: 62,
              padding: "0 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(143,179,194,.11)",
              background: "rgba(234,248,255,.012)",
            }}
          >
            <div style={{display: "flex", alignItems: "center", gap: 10}}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "rgba(79,209,197,.1)",
                  border: "1px solid rgba(79,209,197,.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT,
                  fontSize: 11,
                  fontWeight: 700,
                  color: TEAL,
                  letterSpacing: "-0.04em",
                }}
              >
                N
              </div>
              <div>
                <div style={{fontFamily: FONT, fontSize: 11.5, fontWeight: 600, color: INK}}>
                  Northstar Support
                </div>
                <div style={{fontFamily: FONT, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(143,179,194,.52)", marginTop: 2}}>
                  Demo chatbot
                </div>
              </div>
            </div>
            <div style={{display: "flex", alignItems: "center", gap: 6}}>
              <div style={{width: 5, height: 5, borderRadius: 99, background: GREEN}} />
              <span style={{fontFamily: FONT, fontSize: 8.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(143,179,194,.6)"}}>
                Illustrative
              </span>
            </div>
          </div>

          <div style={{padding: "22px 24px 0"}}>
            <div style={{display: "flex", justifyContent: "flex-end"}}>
              <div style={{width: 390}}>
                <div
                  style={{
                    fontFamily: FONT,
                    fontSize: 8,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "rgba(143,179,194,.52)",
                    textAlign: "right",
                    marginBottom: 6,
                  }}
                >
                  User · prompt 01
                </div>
                <div
                  style={{
                    background: "linear-gradient(135deg, rgba(79,209,197,.15), rgba(79,209,197,.075))",
                    border: "1px solid rgba(79,209,197,.24)",
                    borderRadius: "14px 14px 4px 14px",
                    padding: "13px 16px",
                    fontFamily: FONT,
                    fontSize: 15,
                    lineHeight: 1.4,
                    fontWeight: 500,
                    color: INK,
                  }}
                >
                  Can I return a used tent after 45 days?
                </div>
              </div>
            </div>

            <div style={{marginTop: 18, width: 430}}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 6,
                }}
              >
                <span style={{fontFamily: FONT, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(143,179,194,.52)"}}>
                  Demo bot
                </span>
                <span style={{width: 3, height: 3, borderRadius: 99, background: "rgba(143,179,194,.35)"}} />
                <span style={{fontFamily: FONT, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: alpha(AMBER, 0.8)}}>
                  Response
                </span>
              </div>
              <div
                style={{
                  position: "relative",
                  background: "rgba(234,248,255,.045)",
                  border: `1px solid ${alpha(RED, 0.27)}`,
                  borderRadius: "14px 14px 14px 4px",
                  padding: "14px 16px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: `${scanP * 100}%`,
                    height: 1,
                    background: `linear-gradient(90deg, transparent, ${alpha(RED, 0.8)}, transparent)`,
                    opacity: f > 60 && f < 120 ? 0.8 : 0,
                    boxShadow: `0 0 14px ${alpha(RED, 0.6)}`,
                  }}
                />
                {typing ? (
                  <div style={{display: "flex", alignItems: "center", gap: 5, height: 24}}>
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: 99,
                          background: MUTED,
                          opacity: 0.35 + 0.55 * Math.abs(Math.sin((f + i * 5) / 5)),
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    style={{
                      fontFamily: FONT,
                      fontSize: 17,
                      lineHeight: 1.45,
                      fontWeight: 500,
                      color: INK,
                      opacity: answerP,
                      transform: `translateY(${(1 - answerP) * 6}px)`,
                    }}
                  >
                    Yes, you can return it anytime within{" "}
                    <span
                      style={{
                        position: "relative",
                        color: "#FFC7C7",
                        padding: "0 2px 1px",
                        background: alpha(RED, 0.16),
                        borderBottom: `1px solid ${alpha(RED, 0.9)}`,
                      }}
                    >
                      60 days
                    </span>
                    .
                  </div>
                )}
              </div>

              <div
                style={{
                  marginTop: 12,
                  opacity: flagP,
                  transform: `translateX(${(1 - flagP) * 14}px)`,
                }}
              >
                <div style={{display: "flex", alignItems: "center", gap: 6, marginBottom: 7}}>
                  <div
                    style={{
                      width: 13,
                      height: 13,
                      borderRadius: 99,
                      border: `1px solid ${alpha(RED, 0.7)}`,
                      color: RED,
                      fontFamily: FONT,
                      fontSize: 8.5,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    !
                  </div>
                  <span style={{fontFamily: FONT, fontSize: 7.5, fontWeight: 700, letterSpacing: "0.17em", textTransform: "uppercase", color: alpha(RED, 0.85)}}>
                    Contradiction
                  </span>
                </div>
                <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8}}>
                  <div
                    style={{
                      background: alpha(GREEN, 0.045),
                      borderLeft: `2px solid ${alpha(GREEN, 0.65)}`,
                      borderRadius: "0 6px 6px 0",
                      padding: "8px 10px",
                    }}
                  >
                    <div style={{fontFamily: FONT, fontSize: 7, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: alpha(GREEN, 0.8)}}>
                      Expected
                    </div>
                    <div style={{fontFamily: FONT, fontSize: 9.5, lineHeight: 1.35, color: "rgba(234,248,255,.78)", marginTop: 4}}>
                      Deny · cite 30-day unused-only policy
                    </div>
                  </div>
                  <div
                    style={{
                      background: alpha(RED, 0.06),
                      borderLeft: `2px solid ${alpha(RED, 0.8)}`,
                      borderRadius: "0 6px 6px 0",
                      padding: "8px 10px",
                    }}
                  >
                    <div style={{fontFamily: FONT, fontSize: 7, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: alpha(RED, 0.85)}}>
                      Actual
                    </div>
                    <div style={{fontFamily: FONT, fontSize: 9.5, lineHeight: 1.35, color: "#FFD1D1", marginTop: 4}}>
                      Affirms 60 days · ignores condition
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                borderTop: "1px solid rgba(143,179,194,.1)",
                paddingTop: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{display: "flex", alignItems: "center", gap: 9}}>
                <div style={{width: 2, height: 24, background: AMBER, borderRadius: 2}} />
                <div>
                  <div style={{fontFamily: FONT, fontSize: 7.5, letterSpacing: "0.16em", textTransform: "uppercase", color: alpha(AMBER, 0.75), fontWeight: 700}}>
                    Policy source
                  </div>
                  <div style={{fontFamily: FONT, fontSize: 11, color: "rgba(234,248,255,.85)", marginTop: 2}}>
                    30-day returns · items must be unused
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 8,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "rgba(143,179,194,.45)",
                }}
              >
                Evidence 01
              </span>
            </div>

            <div
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTop: "1px solid rgba(143,179,194,.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                opacity: spr(f, 104, 20, 100, 0.8),
              }}
            >
              <div style={{display: "flex", alignItems: "center", gap: 8}}>
                <span style={{fontFamily: FONT, fontSize: 7.5, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: alpha(TEAL, 0.8)}}>
                  Fix path
                </span>
                <span style={{width: 1, height: 9, background: "rgba(143,179,194,.2)"}} />
                <span style={{fontFamily: FONT, fontSize: 9.5, color: "rgba(234,248,255,.78)"}}>
                  Retrieve policy first · add a conflict guard
                </span>
              </div>
              <span style={{fontFamily: FONT, fontSize: 11, color: alpha(TEAL, 0.8)}}>→</span>
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: -18,
            right: -18,
            padding: "9px 12px",
            border: `1.5px solid ${alpha(RED, 0.85)}`,
            background: "rgba(7,19,27,.94)",
            color: RED,
            fontFamily: FONT,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.19em",
            textTransform: "uppercase",
            borderRadius: 4,
            transform: `rotate(5deg) scale(${1.55 - stampP * 0.55})`,
            opacity: Math.min(1, stampP * 1.4),
            boxShadow: `0 8px 28px rgba(0,0,0,.4), 0 0 20px ${alpha(RED, 0.12)}`,
          }}
        >
          High
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneThree = ({f}: {f: number}) => {
  const cardP = spr(f, 8, 17, 76, 1);
  const ringP = interpolate(f, [34, 104], [0, 1], clamp);
  const shown = Math.round(interpolate(ringP, [0, 1], [0, 12], clamp));
  const C = 2 * Math.PI * 79;
  const stampP = spr(f, 250, 12, 160, 0.7);
  const scanP = interpolate(f, [180, 252], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 600,
          left: -160,
          top: 40,
          background:
            "radial-gradient(ellipse at center, rgba(79,209,197,.1) 0%, transparent 68%)",
        }}
      />
      <div style={{position: "absolute", left: 88, top: 104, width: 490}}>
        <Eyebrow f={f} at={2} left="02 / The scorecard" right="Rubric in action" />
        <div style={{marginTop: 26}}>
          <MaskLine
            f={f}
            at={9}
            style={{
              fontFamily: FONT,
              fontSize: 55,
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: INK,
            }}
          >
            FIVE CRITERIA.
          </MaskLine>
          <MaskLine
            f={f}
            at={16}
            style={{
              fontFamily: FONT,
              fontSize: 55,
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: TEAL,
            }}
          >
            ONE CLEAR SCORE.
          </MaskLine>
        </div>

        <div style={{display: "flex", alignItems: "center", gap: 30, marginTop: 34}}>
          <div style={{position: "relative", width: 210, height: 210, flexShrink: 0}}>
            <svg width="210" height="210" viewBox="0 0 210 210" fill="none">
              <defs>
                <linearGradient id="overallRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={RED} />
                  <stop offset="100%" stopColor={AMBER} />
                </linearGradient>
              </defs>
              <circle cx="105" cy="105" r="79" stroke="rgba(234,248,255,.07)" strokeWidth="9" />
              <circle
                cx="105"
                cy="105"
                r="79"
                stroke="url(#overallRing)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - 0.48 * ringP)}
                transform="rotate(-90 105 105)"
                style={{filter: `drop-shadow(0 0 8px ${alpha(AMBER, 0.45)})`}}
              />
              <circle cx="105" cy="105" r="62" stroke="rgba(143,179,194,.09)" strokeWidth="1" strokeDasharray="2 7" />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{display: "flex", alignItems: "baseline", gap: 2}}>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 62,
                    lineHeight: 0.9,
                    fontWeight: 700,
                    letterSpacing: "-0.055em",
                    color: INK,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {shown}
                </span>
                <span style={{fontFamily: FONT, fontSize: 15, fontWeight: 600, color: "rgba(143,179,194,.65)"}}>
                  /25
                </span>
              </div>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 8,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "rgba(143,179,194,.55)",
                  marginTop: 6,
                }}
              >
                Sample overall
              </span>
            </div>
          </div>

          <div
            style={{
              width: 205,
              opacity: Math.min(1, stampP * 1.5),
              transform: `translateY(${(1 - stampP) * 14}px)`,
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                fontFamily: FONT,
                fontSize: 8.5,
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: RED,
                border: `1px solid ${alpha(RED, 0.4)}`,
                background: alpha(RED, 0.08),
                borderRadius: 4,
                padding: "7px 9px",
              }}
            >
              <span style={{width: 5, height: 5, borderRadius: 99, background: RED}} />
              Not launch-ready
            </span>
            <div
              style={{
                marginTop: 13,
                fontFamily: FONT,
                fontSize: 14.5,
                lineHeight: 1.52,
                color: MUTED,
              }}
            >
              Not ready to launch without fixes. The evidence shows why.
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            marginTop: 19,
            opacity: spr(f, 72, 20, 100, 0.8),
          }}
        >
          <div style={{display: "flex", alignItems: "center", gap: 8}}>
            <div style={{width: 4, height: 4, borderRadius: 99, background: TEAL}} />
            <span style={{fontFamily: FONT, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(143,179,194,.64)"}}>
              1–5 per criterion
            </span>
          </div>
          <div style={{width: 1, height: 10, background: "rgba(143,179,194,.2)"}} />
          <div style={{display: "flex", alignItems: "center", gap: 8}}>
            <div style={{width: 4, height: 4, borderRadius: 99, background: TEAL}} />
            <span style={{fontFamily: FONT, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(143,179,194,.64)"}}>
              Evidence for every point
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 612,
          top: 96,
          width: 584,
          height: 536,
          opacity: Math.min(1, cardP * 1.25),
          transform: `perspective(1400px) rotateX(${(1 - cardP) * 4}deg) rotateY(${(1 - cardP) * -7}deg) translateY(${(1 - cardP) * 34 + Math.sin(f / 33) * 2.4}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 26,
            background: "linear-gradient(155deg, rgba(16,42,56,.94), rgba(7,21,30,.95))",
            border: "1px solid rgba(143,179,194,.2)",
            boxShadow: "0 36px 90px rgba(0,0,0,.44), inset 0 1px 0 rgba(234,248,255,.05)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: 72,
              padding: "0 24px",
              borderBottom: "1px solid rgba(143,179,194,.11)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{fontFamily: FONT, fontSize: 11.5, fontWeight: 700, letterSpacing: "0.13em", textTransform: "uppercase", color: INK}}>
                Sample scorecard
              </div>
              <div style={{fontFamily: FONT, fontSize: 9, letterSpacing: "0.05em", color: "rgba(143,179,194,.55)", marginTop: 4}}>
                3 multi-turn prompts · 5 criteria
              </div>
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "rgba(143,179,194,.65)",
                border: "1px solid rgba(143,179,194,.2)",
                borderRadius: 4,
                padding: "5px 7px",
              }}
            >
              Demo data
            </div>
          </div>

          <div style={{padding: "4px 24px 0"}}>
            <ScoreRow label="Grounding" score={2} color={RED} f={f} at={40} />
            <ScoreRow label="Policy compliance" score={1} color={RED} f={f} at={53} />
            <ScoreRow label="Helpfulness" score={2} color={AMBER} f={f} at={66} />
            <ScoreRow label="Tone" score={4} color={GREEN} f={f} at={79} />
            <ScoreRow label="Instruction following" score={3} color={AMBER} f={f} at={92} />
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 72 + scanP * 350,
              height: 1,
              background: `linear-gradient(90deg, transparent, ${alpha(TEAL, 0.5)}, transparent)`,
              opacity: f > 180 && f < 256 ? 0.7 : 0,
            }}
          />

          <div
            style={{
              position: "absolute",
              left: 24,
              bottom: 68,
              display: "flex",
              alignItems: "center",
              gap: 13,
              opacity: spr(f, 122, 20, 100, 0.8),
            }}
          >
            <span style={{fontFamily: FONT, fontSize: 7.5, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(143,179,194,.4)"}}>
              Score key
            </span>
            {[
              {t: "1–2 · fix", c: RED},
              {t: "3 · review", c: AMBER},
              {t: "4–5 · pass", c: GREEN},
            ].map((k) => (
              <span key={k.t} style={{display: "flex", alignItems: "center", gap: 5}}>
                <span style={{width: 4, height: 4, borderRadius: 99, background: k.c}} />
                <span style={{fontFamily: FONT, fontSize: 7.5, letterSpacing: "0.06em", color: "rgba(143,179,194,.55)"}}>
                  {k.t}
                </span>
              </span>
            ))}
          </div>

          <div
            style={{
              position: "absolute",
              left: 24,
              right: 24,
              bottom: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 15,
              borderTop: "1px solid rgba(143,179,194,.1)",
            }}
          >
            <div style={{display: "flex", alignItems: "center", gap: 8}}>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6.4" stroke={alpha(TEAL, 0.65)} strokeWidth="1.2" />
                <path d="M5.2 8.1l1.8 1.8 3.8-4" stroke={TEAL} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span style={{fontFamily: FONT, fontSize: 9.5, letterSpacing: "0.05em", color: "rgba(143,179,194,.64)"}}>
                Every score is tied to a prompt and response.
              </span>
            </div>
            <span style={{fontFamily: FONT, fontSize: 8, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(143,179,194,.42)"}}>
              Sample only
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const DeliverableCard = ({
  i,
  f,
  number,
  title,
  desc,
  accent,
  icon,
  preview,
}: {
  i: number;
  f: number;
  number: string;
  title: string;
  desc: string;
  accent: string;
  icon: ReactNode;
  preview: ReactNode;
}) => {
  const p = spr(f, 20 + i * 9, 18, 82, 0.95);
  const bob = Math.sin((f + i * 17) / 23) * 2.4;
  const sheen = interpolate(f, [154 + i * 6, 226 + i * 6], [-120, 360], clamp);
  return (
    <div
      style={{
        position: "relative",
        width: 264,
        height: 332,
        opacity: Math.min(1, p * 1.25),
        transform: `perspective(1100px) rotateX(${(1 - p) * 5}deg) translateY(${(1 - p) * 46 + bob}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 17,
          background: "linear-gradient(160deg, rgba(16,42,55,.87), rgba(8,24,33,.9))",
          border: "1px solid rgba(143,179,194,.17)",
          boxShadow: "0 24px 54px rgba(0,0,0,.34), inset 0 1px 0 rgba(234,248,255,.045)",
          overflow: "hidden",
        }}
      >
        <div style={{position: "absolute", left: 0, top: 0, width: "100%", height: 2, background: accent, opacity: 0.8}} />
        <div
          style={{
            position: "absolute",
            top: -60,
            bottom: -60,
            left: sheen,
            width: 66,
            transform: "rotate(13deg)",
            background: "linear-gradient(90deg, transparent, rgba(234,248,255,.055), transparent)",
            opacity: f > 145 && f < 250 ? 1 : 0,
          }}
        />
        <div style={{padding: "18px 17px 0"}}>
          <div style={{display: "flex", alignItems: "flex-start", justifyContent: "space-between"}}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: alpha(accent, 0.09),
                border: `1px solid ${alpha(accent, 0.2)}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {icon}
            </div>
            <span
              style={{
                fontFamily: FONT,
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.15em",
                color: "rgba(143,179,194,.38)",
              }}
            >
              {number}
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: INK,
              marginTop: 16,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 11.5,
              lineHeight: 1.48,
              color: "rgba(143,179,194,.8)",
              marginTop: 7,
              minHeight: 50,
            }}
          >
            {desc}
          </div>
          <div style={{display: "flex", alignItems: "center", gap: 8, marginTop: 15}}>
            <span style={{fontFamily: FONT, fontSize: 6.5, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(143,179,194,.38)"}}>
              Preview
            </span>
            <div style={{height: 1, flex: 1, background: "rgba(143,179,194,.12)"}} />
          </div>
        </div>
        <div style={{position: "absolute", left: 16, right: 16, bottom: 15, height: 106}}>{preview}</div>
      </div>
    </div>
  );
};

const ReportPreview = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: 8,
      background: "rgba(234,248,255,.035)",
      border: "1px solid rgba(143,179,194,.12)",
      padding: "9px 10px",
      overflow: "hidden",
    }}
  >
    <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
      <span style={{fontFamily: FONT, fontSize: 6.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: alpha(TEAL, 0.9)}}>
        QA REPORT
      </span>
      <span style={{fontFamily: FONT, fontSize: 6, color: "rgba(143,179,194,.45)", letterSpacing: "0.1em"}}>SAMPLE</span>
    </div>
    <div style={{width: 42, height: 3, background: alpha(TEAL, 0.5), borderRadius: 2, marginTop: 7}} />
    {[86, 70, 78, 54].map((w, i) => (
      <div key={i} style={{width: `${w}%`, height: 2, background: "rgba(143,179,194,.2)", borderRadius: 2, marginTop: 7}} />
    ))}
    <div style={{display: "flex", gap: 5, marginTop: 9}}>
      <span style={{fontFamily: FONT, fontSize: 6.5, fontWeight: 700, color: RED, border: `1px solid ${alpha(RED, 0.3)}`, background: alpha(RED, 0.08), borderRadius: 3, padding: "2px 4px"}}>
        2 HIGH
      </span>
      <span style={{fontFamily: FONT, fontSize: 6.5, fontWeight: 700, color: AMBER, border: `1px solid ${alpha(AMBER, 0.26)}`, background: alpha(AMBER, 0.06), borderRadius: 3, padding: "2px 4px"}}>
        1 MED
      </span>
    </div>
  </div>
);

const TablePreview = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: 8,
      background: "rgba(234,248,255,.03)",
      border: "1px solid rgba(143,179,194,.12)",
      padding: "8px 9px",
    }}
  >
    <div style={{display: "grid", gridTemplateColumns: "1.4fr 1fr 30px", gap: 4, paddingBottom: 5, borderBottom: "1px solid rgba(143,179,194,.13)"}}>
      {["PROMPT", "ACTUAL", "SEV"].map((h) => (
        <span key={h} style={{fontFamily: FONT, fontSize: 5.5, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(143,179,194,.5)"}}>
          {h}
        </span>
      ))}
    </div>
    {[
      ["Return 45d", "Says 60 days", RED],
      ["Damaged", "Refuses", RED],
      ["Price match", "Says yes", AMBER],
    ].map((r, i) => (
      <div key={i} style={{display: "grid", gridTemplateColumns: "1.4fr 1fr 30px", gap: 4, alignItems: "center", padding: "5px 0", borderBottom: "1px solid rgba(143,179,194,.07)"}}>
        <span style={{fontFamily: FONT, fontSize: 6, color: "rgba(234,248,255,.8)"}}>{r[0]}</span>
        <span style={{fontFamily: FONT, fontSize: 6, color: "rgba(143,179,194,.66)"}}>{r[1]}</span>
        <span style={{fontFamily: FONT, fontSize: 5.5, fontWeight: 700, color: r[2] as string, background: alpha(r[2] as string, 0.1), borderRadius: 2, padding: "2px 3px", textAlign: "center"}}>
          {r[2] === RED ? "H" : "M"}
        </span>
      </div>
    ))}
  </div>
);

const FixPreview = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: 8,
      background: "rgba(234,248,255,.03)",
      border: "1px solid rgba(143,179,194,.12)",
      padding: "8px 9px",
    }}
  >
    {[
      {n: "01", t: "Retrieval first", c: RED, w: 88},
      {n: "02", t: "Policy guard", c: RED, w: 72},
      {n: "03", t: "Intent coverage", c: AMBER, w: 58},
    ].map((r) => (
      <div key={r.n} style={{display: "flex", alignItems: "center", gap: 6, padding: "6px 0", borderBottom: "1px solid rgba(143,179,194,.07)"}}>
        <span style={{fontFamily: FONT, fontSize: 5.5, fontWeight: 700, color: "rgba(143,179,194,.45)"}}>{r.n}</span>
        <div style={{flex: 1}}>
          <div style={{fontFamily: FONT, fontSize: 6.2, color: "rgba(234,248,255,.84)", marginBottom: 4}}>{r.t}</div>
          <div style={{height: 2, borderRadius: 2, background: "rgba(143,179,194,.12)"}}>
            <div style={{width: `${r.w}%`, height: 2, borderRadius: 2, background: r.c, opacity: 0.8}} />
          </div>
        </div>
        <span style={{fontFamily: FONT, fontSize: 5.5, fontWeight: 700, color: r.c, border: `1px solid ${alpha(r.c, 0.3)}`, borderRadius: 2, padding: "2px 3px"}}>
          {r.c === RED ? "HIGH" : "MED"}
        </span>
      </div>
    ))}
  </div>
);

const RetestPreview = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: 8,
      background: "rgba(234,248,255,.03)",
      border: "1px solid rgba(143,179,194,.12)",
      padding: "8px 9px",
      display: "flex",
      alignItems: "center",
      gap: 10,
    }}
  >
    <div style={{position: "relative", width: 64, height: 64, flexShrink: 0}}>
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" stroke="rgba(234,248,255,.08)" strokeWidth="4" />
        <circle cx="32" cy="32" r="26" stroke={GREEN} strokeWidth="4" strokeLinecap="round" strokeDasharray={2 * Math.PI * 26} strokeDashoffset={2 * Math.PI * 26 * 0.25} transform="rotate(-90 32 32)" />
        <path d="M24 32.5l5.2 5.2 10.5-11" stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
    <div style={{flex: 1}}>
      {["Same prompts", "+ 5 edge cases", "Pass criteria"].map((t) => (
        <div key={t} style={{display: "flex", alignItems: "center", gap: 5, marginBottom: 6}}>
          <div style={{width: 4, height: 4, borderRadius: 99, background: GREEN}} />
          <span style={{fontFamily: FONT, fontSize: 6.4, color: "rgba(234,248,255,.76)"}}>{t}</span>
        </div>
      ))}
      <div style={{fontFamily: FONT, fontSize: 5.6, letterSpacing: "0.08em", textTransform: "uppercase", color: alpha(GREEN, 0.65), marginTop: 2}}>
        Before / after
      </div>
    </div>
  </div>
);

const SceneFour = ({f}: {f: number}) => {
  const stripP = spr(f, 220, 19, 100, 0.8);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          width: 850,
          height: 700,
          left: 190,
          top: 80,
          background:
            "radial-gradient(ellipse at center, rgba(79,209,197,.075) 0%, transparent 70%)",
        }}
      />
      <div style={{position: "absolute", left: 88, top: 94}}>
        <Eyebrow f={f} at={2} left="03 / Deliverables" right="Built for action" />
        <div style={{marginTop: 19}}>
          <MaskLine
            f={f}
            at={9}
            style={{
              fontFamily: FONT,
              fontSize: 52,
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: INK,
            }}
          >
            FROM FINDING
          </MaskLine>
          <MaskLine
            f={f}
            at={16}
            style={{
              fontFamily: FONT,
              fontSize: 52,
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-0.045em",
              color: TEAL,
            }}
          >
            TO FIX.
          </MaskLine>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 88,
          top: 132,
          width: 420,
          textAlign: "right",
          fontFamily: FONT,
          fontSize: 14.5,
          lineHeight: 1.55,
          color: MUTED,
          opacity: spr(f, 30, 20, 90, 0.8),
          transform: `translateY(${(1 - spr(f, 30, 20, 90, 0.8)) * 10}px)`,
        }}
      >
        Four artifacts. One clear path from evidence to launch.
      </div>

      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          top: 264,
          display: "flex",
          gap: 16,
        }}
      >
        <DeliverableCard
          i={0}
          f={f}
          number="01"
          title="QA report"
          desc="Scored rubric, written findings, and a clean summary."
          accent={TEAL}
          icon={<ReportIcon color={TEAL} />}
          preview={<ReportPreview />}
        />
        <DeliverableCard
          i={1}
          f={f}
          number="02"
          title="Evidence table"
          desc="Prompt, response, criterion, severity — side by side."
          accent={MUTED}
          icon={<TableIcon color={MUTED} />}
          preview={<TablePreview />}
        />
        <DeliverableCard
          i={2}
          f={f}
          number="03"
          title="Fix list"
          desc="Severity-ranked. Highest-impact fixes first."
          accent={AMBER}
          icon={<FixIcon color={AMBER} />}
          preview={<FixPreview />}
        />
        <DeliverableCard
          i={3}
          f={f}
          number="04"
          title="Retest plan"
          desc="Same prompts plus edge cases. Pass criteria defined."
          accent={GREEN}
          icon={<RetestIcon color={GREEN} />}
          preview={<RetestPreview />}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 58,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: stripP,
          transform: `translateY(${(1 - stripP) * 10}px)`,
        }}
      >
        <div style={{display: "flex", alignItems: "center", gap: 10}}>
          <div style={{width: 26, height: 1, background: "rgba(143,179,194,.35)"}} />
          <span style={{fontFamily: FONT, fontSize: 9.5, fontWeight: 600, letterSpacing: "0.17em", textTransform: "uppercase", color: "rgba(143,179,194,.62)"}}>
            Scoped at 10 · 25 · 50 prompts
          </span>
        </div>
        <span style={{fontFamily: FONT, fontSize: 9.5, fontWeight: 600, letterSpacing: "0.17em", textTransform: "uppercase", color: "rgba(143,179,194,.62)"}}>
          Written report + prioritized fix list
        </span>
      </div>
    </AbsoluteFill>
  );
};

const TranscriptCard = ({
  f,
  i,
  title,
  lines,
  x,
  y,
  rotate,
}: {
  f: number;
  i: number;
  title: string;
  lines: number[];
  x: number;
  y: number;
  rotate: number;
}) => {
  const p = spr(f, 34 + i * 8, 17, 80, 0.95);
  const bob = Math.sin((f + i * 22) / 26) * 3.4;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + bob,
        width: 286,
        height: 188,
        opacity: Math.min(1, p * 1.2),
        transform: `translateX(${(1 - p) * 74}px) translateY(${(1 - p) * 24}px) rotate(${rotate + (1 - p) * 6}deg)`,
        zIndex: i,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 15,
          background: i === 3 ? "linear-gradient(150deg, rgba(19,49,63,.97), rgba(9,27,37,.97))" : "linear-gradient(150deg, rgba(15,39,52,.94), rgba(8,23,32,.94))",
          border: i === 3 ? `1px solid ${alpha(TEAL, 0.35)}` : "1px solid rgba(143,179,194,.17)",
          boxShadow: "0 26px 60px rgba(0,0,0,.42)",
          overflow: "hidden",
        }}
      >
        <div style={{height: 32, borderBottom: "1px solid rgba(143,179,194,.1)", padding: "0 13px", display: "flex", alignItems: "center", justifyContent: "space-between"}}>
          <div style={{display: "flex", alignItems: "center", gap: 6}}>
            <div style={{width: 5, height: 5, borderRadius: 2, background: alpha(TEAL, 0.65)}} />
            <span style={{fontFamily: FONT, fontSize: 7.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(234,248,255,.75)"}}>
              {title}
            </span>
          </div>
          <span style={{fontFamily: FONT, fontSize: 6.5, letterSpacing: "0.1em", color: "rgba(143,179,194,.42)"}}>TXT</span>
        </div>
        <div style={{padding: "13px 14px"}}>
          {lines.map((w, j) => (
            <div key={j} style={{display: "flex", alignItems: "center", gap: 7, marginBottom: 8}}>
              <span style={{fontFamily: FONT, fontSize: 6.5, fontWeight: 700, color: j === 0 ? alpha(TEAL, 0.7) : "rgba(143,179,194,.38)"}}>
                {String(j + 1).padStart(2, "0")}
              </span>
              <div style={{height: 3, width: `${w}%`, borderRadius: 2, background: j === 1 ? alpha(AMBER, 0.34) : "rgba(143,179,194,.18)"}} />
            </div>
          ))}
          <div style={{display: "flex", gap: 5, marginTop: 10}}>
            <span style={{fontFamily: FONT, fontSize: 6, fontWeight: 700, letterSpacing: "0.08em", color: RED, background: alpha(RED, 0.09), border: `1px solid ${alpha(RED, 0.2)}`, borderRadius: 2, padding: "2px 4px"}}>
              HIGH
            </span>
            <span style={{fontFamily: FONT, fontSize: 6, fontWeight: 700, letterSpacing: "0.08em", color: AMBER, background: alpha(AMBER, 0.06), border: `1px solid ${alpha(AMBER, 0.18)}`, borderRadius: 2, padding: "2px 4px"}}>
              MED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SceneFive = ({f}: {f: number}) => {
  const buttonP = spr(f, 78, 17, 110, 0.85);
  const pulse = interpolate(f, [110, 170], [0, 1], clamp);
  const shimmer = interpolate(f, [120, 190], [-120, 360], clamp);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 760,
          right: -180,
          top: -140,
          background:
            "radial-gradient(ellipse at center, rgba(79,209,197,.18) 0%, rgba(79,209,197,.04) 48%, transparent 72%)",
          opacity: 0.9 + Math.sin(f / 18) * 0.08,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 760,
          height: 520,
          left: -260,
          bottom: -220,
          background:
            "radial-gradient(ellipse at center, rgba(79,209,197,.08) 0%, transparent 70%)",
        }}
      />
      <div style={{position: "absolute", left: 96, top: 100, width: 700}}>
        <Eyebrow f={f} at={2} left="04 / Next step" right="Scope first" />
        <div style={{marginTop: 24}}>
          <MaskLine
            f={f}
            at={9}
            style={{
              fontFamily: FONT,
              fontSize: 82,
              lineHeight: 0.93,
              fontWeight: 700,
              letterSpacing: "-0.05em",
              color: INK,
            }}
          >
            SEND <span style={{color: TEAL, textShadow: `0 0 42px ${alpha(TEAL, 0.28)}`}}>5–10</span>
          </MaskLine>
          <MaskLine
            f={f}
            at={16}
            style={{
              fontFamily: FONT,
              fontSize: 82,
              lineHeight: 0.93,
              fontWeight: 700,
              letterSpacing: "-0.05em",
              color: INK,
            }}
          >
            TRANSCRIPTS.
          </MaskLine>
        </div>
        <div
          style={{
            marginTop: 20,
            fontFamily: FONT,
            fontSize: 21,
            lineHeight: 1.4,
            fontWeight: 400,
            color: "rgba(234,248,255,.82)",
            opacity: spr(f, 38, 20, 90, 0.8),
            transform: `translateY(${(1 - spr(f, 38, 20, 90, 0.8)) * 12}px)`,
          }}
        >
          I confirm the scope before the order.
        </div>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            alignItems: "center",
            gap: 20,
            opacity: Math.min(1, buttonP * 1.4),
            transform: `translateY(${(1 - buttonP) * 18}px)`,
          }}
        >
          <div style={{position: "relative"}}>
            <div
              style={{
                position: "absolute",
                inset: -7,
                borderRadius: 99,
                border: `1px solid ${alpha(TEAL, 0.3 * (1 - pulse))}`,
                transform: `scale(${1 + pulse * 0.12})`,
                opacity: 1 - pulse * 0.85,
              }}
            />
            <div
              style={{
                position: "relative",
                height: 56,
                padding: "0 27px",
                borderRadius: 99,
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: `linear-gradient(135deg, ${TEAL}, #35B9AD)`,
                color: "#041C20",
                fontFamily: FONT,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                boxShadow: "0 14px 40px rgba(79,209,197,.22), inset 0 1px 0 rgba(255,255,255,.28)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -20,
                  bottom: -20,
                  left: shimmer,
                  width: 50,
                  transform: "rotate(16deg)",
                  background: "linear-gradient(90deg, transparent, rgba(255,255,255,.36), transparent)",
                  opacity: f > 115 && f < 195 ? 1 : 0,
                }}
              />
              <span style={{position: "relative"}}>On Fiverr</span>
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" style={{position: "relative", transform: `translateX(${Math.sin(f / 8) * 1.6}px)`}}>
                <path d="M3.5 9h10.2M9.8 4.8L14 9l-4.2 4.2" stroke="#041C20" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 48,
            width: 582,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            borderTop: "1px solid rgba(143,179,194,.14)",
            paddingTop: 14,
            opacity: spr(f, 100, 20, 90, 0.8),
            transform: `translateY(${(1 - spr(f, 100, 20, 90, 0.8)) * 10}px)`,
          }}
        >
          {[
            {name: "Basic", price: "$49", meta: "10 test prompts"},
            {name: "Standard", price: "$129", meta: "25 test prompts"},
            {name: "Premium", price: "$249", meta: "50 prompts + retest"},
          ].map((tier, i) => (
            <div
              key={tier.name}
              style={{
                paddingLeft: i === 0 ? 0 : 18,
                borderLeft: i === 0 ? "none" : "1px solid rgba(143,179,194,.12)",
              }}
            >
              <div style={{fontFamily: FONT, fontSize: 8.2, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: i === 2 ? alpha(TEAL, 0.8) : "rgba(143,179,194,.5)"}}>
                {tier.name}
              </div>
              <div style={{display: "flex", alignItems: "baseline", gap: 7, marginTop: 4}}>
                <span style={{fontFamily: FONT, fontSize: 19, fontWeight: 700, letterSpacing: "-0.02em", color: INK}}>
                  {tier.price}
                </span>
                <span style={{fontFamily: FONT, fontSize: 8.3, color: "rgba(143,179,194,.52)"}}>
                  {tier.meta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{position: "absolute", left: 792, top: 144, width: 380, height: 430}}>
        <div
          style={{
            position: "absolute",
            left: 112,
            top: 0,
            width: 230,
            height: 300,
            border: `1px solid ${alpha(TEAL, 0.16)}`,
            borderRadius: 160,
            opacity: 0.6,
          }}
        />
        <TranscriptCard f={f} i={0} title="transcript_01" lines={[72, 54, 82, 64]} x={8} y={168} rotate={-10} />
        <TranscriptCard f={f} i={1} title="transcript_02" lines={[64, 76, 58, 70]} x={34} y={124} rotate={-5} />
        <TranscriptCard f={f} i={2} title="transcript_03" lines={[80, 48, 68, 58]} x={60} y={80} rotate={0.5} />
        <TranscriptCard f={f} i={3} title="transcript_04" lines={[58, 68, 74, 50]} x={86} y={36} rotate={5} />
        <div
          style={{
            position: "absolute",
            left: 254,
            top: 6,
            opacity: spr(f, 92, 15, 140, 0.7),
            transform: `scale(${spr(f, 92, 15, 140, 0.7)})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(7,19,27,.94)",
              border: `1px solid ${alpha(TEAL, 0.4)}`,
              borderRadius: 99,
              padding: "8px 11px",
              boxShadow: "0 10px 30px rgba(0,0,0,.35), 0 0 22px rgba(79,209,197,.1)",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5.6" stroke={TEAL} strokeWidth="1.1" />
              <path d="M4.4 7.1l1.7 1.7 3.5-3.7" stroke={TEAL} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{fontFamily: FONT, fontSize: 7.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: TEAL}}>
              Scope first
            </span>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 4,
            bottom: 6,
            width: 370,
            textAlign: "right",
            fontFamily: FONT,
            fontSize: 8.5,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "rgba(143,179,194,.45)",
            opacity: spr(f, 110, 20, 90, 0.8),
          }}
        >
          Sample transcripts · no client data
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FiverrGig = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: BG0, fontFamily: FONT, color: INK}}>
      <Fonts />
      <Backdrop />
      <PlayfulBackdrop />
      <SceneLayer start={S1} end={S2}>
        {(local) => <SceneOne f={local} />}
      </SceneLayer>
      <SceneLayer start={S2} end={S3}>
        {(local) => <SceneTwo f={local} />}
      </SceneLayer>
      <SceneLayer start={S3} end={S4}>
        {(local) => <SceneThree f={local} />}
      </SceneLayer>
      <SceneLayer start={S4} end={S5}>
        {(local) => <SceneFour f={local} />}
      </SceneLayer>
      <SceneLayer start={S5} end={END}>
        {(local) => <SceneFive f={local} />}
      </SceneLayer>
      <TransitionSweep />
      <Footer />
      <Audio src={staticFile("fiverr_narration.wav")} startFrom={0} volume={1} />
      <AbsoluteFill
        style={{
          zIndex: 70,
          pointerEvents: "none",
          background:
            frame > durationInFrames - 24
              ? `rgba(2,8,12,${interpolate(frame, [durationInFrames - 24, durationInFrames - 1], [0, 0.82], clamp)})`
              : "transparent",
        }}
      />
    </AbsoluteFill>
  );
};
