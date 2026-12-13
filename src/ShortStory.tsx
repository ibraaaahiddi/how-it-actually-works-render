import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import storyData from "./story.json";

const GOLD = "#c9a45c";
const PAPER = "#ece4d2";
const RED = "#b54a3a";
const INK = "#070a0f";
const serif = 'Georgia, "Times New Roman", "DejaVu Serif", serif';
type Word = {w: string; s: number; e: number};

type Seg = {
  id: string;
  img: string;
  pos: string;
  chip: string;
  lines: string[];
  accent?: string;
  stamp: string | null;
  color: "gold" | "red";
  variant: "default" | "ink" | "map";
  src: string;
  words: Word[];
  frames: number;
  from: number;
  cross?: string | null;     // path to red-cross overlay image (e.g. "skills/external/agents-office/assets/cross.png")
  crossDelay?: number;       // seconds into segment to show cross
  lowerThird?: string | null; // optional lower-third text
  stampWord?: string;        // word that triggers the stamp
  etf?: {
    ticker: string;
    name: string;
    stats: [string, string][];
    meter: number;
  };
};

const story = storyData as unknown as Seg[];

const STAMP_WORD: Record<string, string> = {
  s01: "1258",
  s02: "survived",
  s04: "al-kharizmi",
  s05: "world",
  s06: "may",
  s07: "arabic",
  s08: "sacked",
  s09: "legend",
  s10: "survived",
  s11: "today",
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");

const stampFrameFor = (seg: Seg): number | null => {
  if (!seg.stamp) return null;
  const key = seg.stampWord || STAMP_WORD[seg.id];
  if (!key) return Math.round(seg.frames * 0.4);
  const i = seg.words.findIndex((w) => norm(w.w).startsWith(norm(key)));
  if (i < 0) return Math.round(seg.frames * 0.4);
  return Math.max(4, Math.round((seg.words[i].s / 1000) * 30));
};

const shake = (frame: number, at: number | null, amp = 13) => {
  if (at === null || frame < at || frame > at + 14) return 0;
  const t = frame - at;
  return Math.sin(t * 2.7) * amp * Math.exp(-t / 4.5);
};

const Chip = ({text}: {text: string}) => {
  const frame = useCurrentFrame();
  const s = spring({frame, fps: 30, config: {damping: 18, stiffness: 110}});
  return (
    <div
      style={{
        position: "absolute",
        top: 172,
        left: 74,
        padding: "12px 22px",
        border: "1px solid rgba(201,164,92,.7)",
        background: "rgba(7,10,15,.55)",
        color: GOLD,
        fontFamily: serif,
        fontSize: 22,
        letterSpacing: ".32em",
        textTransform: "uppercase",
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [-24, 0])}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Brand = () => (
  <div
    style={{
      position: "absolute",
      top: 178,
      right: 74,
      color: "rgba(201,164,92,.62)",
      fontFamily: serif,
      fontSize: 17,
      letterSpacing: ".3em",
      textTransform: "uppercase",
    }}
  >
    THE HALAL FILTER
  </div>
);

const Stamp = ({
  text,
  color,
  at,
}: {
  text: string;
  color: string;
  at: number;
}) => {
  const frame = useCurrentFrame();
  const s = spring({
    frame: frame - at,
    fps: 30,
    config: {damping: 11, stiffness: 220, mass: 0.7},
  });
  const opacity = interpolate(frame, [at, at + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        bottom: 1040,
        padding: "10px 20px",
        border: `6px solid ${color}`,
        background: "rgba(5,7,10,.5)",
        color,
        fontFamily: serif,
        fontSize: 30,
        letterSpacing: ".2em",
        textTransform: "uppercase",
        transform: `rotate(-7deg) scale(${interpolate(s, [0, 1], [1.8, 1])})`,
        opacity: opacity * interpolate(s, [0, 1], [0, 1]),
        textShadow: "0 2px 18px rgba(0,0,0,.5)",
      }}
    >
      {text}
    </div>
  );
};

const Karaoke = ({words}: {words: Word[]}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame / fps) * 1000;

  let active = words.findIndex((w) => t >= w.s && t < w.e);
  if (active < 0) {
    for (let i = 0; i < words.length; i++) {
      if (words[i].s <= t) {
        active = i;
      }
    }
  }
  const safeActive = Math.max(0, active);
  const start = Math.max(0, Math.min(Math.max(0, words.length - 7), safeActive - 2));
  const visible = words.slice(start, start + 7);

  return (
    <div
      style={{
        position: "absolute",
        left: 62,
        right: 62,
        bottom: 318,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 960,
          padding: "14px 24px 16px",
          borderLeft: `4px solid ${GOLD}`,
          background: "rgba(5,7,10,.62)",
          fontFamily: '"Segoe UI", Arial, sans-serif',
          fontWeight: 600,
          fontSize: 40,
          lineHeight: 1.22,
          textAlign: "center",
          color: PAPER,
        }}
      >
        {visible.map((w, i) => {
          const idx = start + i;
          const isActive = idx === safeActive;
          const spoken = w.e <= t;
          return (
            <span
              key={`${w.w}-${idx}`}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color: isActive ? GOLD : PAPER,
                opacity: isActive ? 1 : spoken ? 0.92 : 0.36,
                transform: isActive ? "scale(1.04)" : "scale(1)",
                textShadow: "0 2px 12px rgba(0,0,0,.85)",
              }}
            >
              {`${w.w} `}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Source = ({text}: {text: string}) => (
  <div
    style={{
      position: "absolute",
      left: 56,
      right: 56,
      bottom: 246,
      textAlign: "center",
      fontFamily: serif,
      fontSize: 16,
      letterSpacing: ".14em",
      textTransform: "uppercase",
      color: "rgba(236,228,210,.48)",
    }}
  >
    {text}
  </div>
);

const Headline = ({
  lines,
  accent,
}: {
  lines: string[];
  accent?: string;
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(92, Math.floor(950 / (0.62 * longest)));

  return (
    <div
      style={{
        position: "absolute",
        left: 66,
        right: 56,
        bottom: 660,
        fontFamily: serif,
        fontSize: size,
        lineHeight: 0.97,
        letterSpacing: "-.03em",
        textTransform: "uppercase",
        color: PAPER,
        textShadow: "0 4px 30px rgba(0,0,0,.75)",
      }}
    >
      {lines.map((line, i) => {
        const s = spring({
          frame: frame - 5 - i * 4,
          fps,
          config: {damping: 15, stiffness: 110},
        });
        const hasAccent = accent && line.includes(accent);
        const [before, after] = hasAccent ? line.split(accent) : ["", ""];
        return (
          <div
            key={line}
            style={{
              opacity: s,
              whiteSpace: "nowrap",
              transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
            }}
          >
            {hasAccent ? (
              <>
                {before}
                <span style={{color: GOLD}}>{accent}</span>
                {after}
              </>
            ) : (
              line
            )}
          </div>
        );
      })}
    </div>
  );
};

const CrossOverlay = ({seg}: {seg: Seg}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const start = seg.crossDelay ?? 0.5;
  const end = start + 2.5;
  const crossStartFrame = Math.floor(start * fps);
  const crossEndFrame = Math.floor(end * fps);

  if (!seg.cross) return null;
  if (frame < crossStartFrame || frame > crossEndFrame) return null;

  const s = spring({
    frame: frame - crossStartFrame,
    fps: 30,
    config: {damping: 16, stiffness: 180, mass: 0.8},
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        opacity: interpolate(s, [0, 1], [0, 1]),
        transform: `scale(${interpolate(s, [0, 1], [0.6, 1.2])})`,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile(`skills/external/agents-office/${seg.cross}`)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          objectPosition: "center",
          mixBlendMode: "multiply",
          filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.6))",
        }}
      />
    </div>
  );
};

const LowerThird = ({text}: {text: string}) => {
  const frame = useCurrentFrame();
  const s = spring({frame, fps: 30, config: {damping: 20, stiffness: 140}});
  return (
    <div
      style={{
        position: "absolute",
        bottom: 120,
        left: 66,
        right: 66,
        padding: "10px 18px",
        background: "rgba(7,10,15,.85)",
        borderLeft: "4px solid #c9a45c",
        color: PAPER,
        fontFamily: serif,
        fontSize: 20,
        letterSpacing: ".02em",
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [20, 0])}px)`,
      }}
    >
      {text}
    </div>
  );
};

const EtfCard = ({etf}: {etf: NonNullable<Seg["etf"]>}) => {
  const frame = useCurrentFrame();
  const s = spring({
    frame: frame - 6,
    fps: 30,
    config: {damping: 18, stiffness: 120},
  });
  const sheen = interpolate(frame, [8, 42], [-40, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 258,
        left: 56,
        right: 56,
        padding: "22px 28px 20px",
        background:
          "linear-gradient(145deg, rgba(7,10,15,.93), rgba(12,16,23,.78))",
        border: "1px solid rgba(201,164,92,.42)",
        boxShadow: "0 24px 60px rgba(0,0,0,.55)",
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px)`,
        overflow: "hidden",
        fontFamily: serif,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 120,
          left: `${sheen}%`,
          background:
            "linear-gradient(90deg, transparent, rgba(201,164,92,.10), transparent)",
          transform: "skewX(-18deg)",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 22,
        }}
      >
        <div>
          <div
            style={{
              color: GOLD,
              fontSize: 14,
              letterSpacing: ".3em",
              textTransform: "uppercase",
            }}
          >
            Halal pick
          </div>
          <div
            style={{
              color: PAPER,
              fontSize: 84,
              lineHeight: 0.95,
              letterSpacing: "-.02em",
            }}
          >
            {etf.ticker}
          </div>
        </div>
        <div
          style={{
            flex: 1,
            textAlign: "right",
            color: "rgba(236,228,210,.82)",
            fontSize: 20,
            lineHeight: 1.22,
            paddingBottom: 4,
          }}
        >
          {etf.name}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          gap: 18,
          marginTop: 14,
          paddingTop: 14,
          borderTop: "1px solid rgba(201,164,92,.22)",
        }}
      >
        {etf.stats.map(([k, v]) => (
          <div key={k} style={{flex: 1}}>
            <div
              style={{
                color: "rgba(201,164,92,.8)",
                fontSize: 12,
                letterSpacing: ".2em",
                textTransform: "uppercase",
              }}
            >
              {k}
            </div>
            <div style={{color: PAPER, fontSize: 28, marginTop: 1}}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Segment = ({seg}: {seg: Seg}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, seg.frames], [1.1, 1.22], {
    extrapolateRight: "clamp",
  });
  const snap = interpolate(frame, [0, 7], [1.05, 1], {
    extrapolateRight: "clamp",
  });
  const drift = interpolate(frame, [0, seg.frames], [-14, 14], {
    extrapolateRight: "clamp",
  });

  const stampAt = stampFrameFor(seg);
  const sx = shake(frame, stampAt, 14);
  const sy = shake(frame, stampAt, 9);

  const inkOpacity = interpolate(frame, [12, 56], [0, 0.8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const inkGrow = interpolate(frame, [12, 90], [0.6, 1.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ink2 = interpolate(frame, [26, 110], [0.5, 1.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stampColor = seg.color === "red" ? RED : GOLD;

  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: "hidden"}}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${sx}px, ${sy}px)`,
        }}
      >
        <Img
          src={staticFile(`story/graded/${seg.img}`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: seg.pos,
            transform: `scale(${zoom * snap}) translateX(${drift}px)`,
          }}
        />

        {/* Dark overlay gradient */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(5,7,10,.66) 0%, rgba(5,7,10,.12) 28%, rgba(5,7,10,.02) 42%, rgba(5,7,10,.55) 58%, rgba(5,7,10,.9) 78%, rgba(5,7,10,.97) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(120% 80% at 50% 46%, transparent 46%, rgba(0,0,0,.62) 100%)",
          }}
        />

        {seg.variant === "ink" ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 240,
                left: -200,
                width: 1280,
                height: 780,
                background:
                  "radial-gradient(closest-side, rgba(0,0,0,.97), rgba(0,0,0,.86) 44%, rgba(0,0,0,0) 74%)",
                opacity: inkOpacity,
                transform: `scale(${inkGrow})`,
                mixBlendMode: "multiply",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 620,
                right: -260,
                width: 1020,
                height: 660,
                background:
                  "radial-gradient(closest-side, rgba(0,0,0,.95), rgba(0,0,0,.78) 46%, rgba(0,0,0,0) 76%)",
                opacity: inkOpacity * 0.7,
                transform: `scale(${ink2})`,
                mixBlendMode: "multiply",
              }}
            />
          </>
        ) : null}

        {seg.variant === "map" ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "repeating-linear-gradient(0deg, rgba(201,164,92,.05) 0px, rgba(201,164,92,.05) 1px, transparent 1px, transparent 90px)",
              opacity: 0.5,
            }}
          />
        ) : null}

        {/* Red cross overlay for haram items */}
        <CrossOverlay seg={seg} />

        {/* Lower third text */}
        {seg.lowerThird && <LowerThird text={seg.lowerThird} />}
      </div>

      <Chip text={seg.chip} />
      <Brand />
      {seg.etf ? <EtfCard etf={seg.etf} /> : null}
      {seg.stamp && stampAt !== null ? (
        <Stamp text={seg.stamp} color={stampColor} at={stampAt} />
      ) : null}
      <Headline lines={seg.lines} accent={seg.accent} />
      <Karaoke words={seg.words} />
      <Source text={seg.src} />
    </AbsoluteFill>
  );
};

const BOOM: Record<string, number> = {
  seg_01: 0.34,
  seg_02: 0.28,
};

const totalFrames = story.reduce((acc, seg) => acc + seg.frames, 0);

export const ShortStory = () => {
  const frame = useCurrentFrame();

  const flash = story.reduce((acc, seg) => {
    if (seg.from === 0) {
      return acc;
    }
    return Math.max(
      acc,
      interpolate(frame, [seg.from - 2, seg.from, seg.from + 2], [0, 0.75, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );
  }, 0);

  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      {story.map((seg) => (
        <Sequence key={seg.id} from={seg.from} durationInFrames={seg.frames}>
          <Segment seg={seg} />
          <Audio src={staticFile(`story/audio/${seg.id}.mp3`)} />
          {BOOM[seg.id] ? (
            <Sequence from={stampFrameFor(seg) ?? 0} durationInFrames={27}>
              <Audio src={staticFile("boom.wav")} volume={BOOM[seg.id]} />
            </Sequence>
          ) : null}
          {seg.from > 0 ? (
            <Sequence from={0} durationInFrames={20}>
              <Audio src={staticFile("whoosh.wav")} volume={0.2} />
            </Sequence>
          ) : null}
        </Sequence>
      ))}

      <Audio
        src={staticFile("bed.wav")}
        volume={(f) =>
          interpolate(
            f,
            [0, 30, totalFrames - 70, totalFrames],
            [0, 1.8, 1.8, 0],
            {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
          )
        }
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 5,
          background: "rgba(236,228,210,.12)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 5,
          width: `${Math.min(100, (frame / totalFrames) * 100)}%`,
          background: GOLD,
          opacity: 0.85,
        }}
      />

      <AbsoluteFill
        style={{backgroundColor: "#000", opacity: flash, pointerEvents: "none"}}
      />
    </AbsoluteFill>
  );
};
