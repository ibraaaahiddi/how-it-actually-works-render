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
import a1 from "./a1.json";
import a2 from "./a2.json";
import a3 from "./a3.json";

const GOLD = "#c9a45c";
const PAPER = "#ece4d2";
const RED = "#b54a3a";
const INK = "#070a0f";
const serif = 'Georgia, "Times New Roman", "DejaVu Serif", serif';

type Word = {w: string; s: number; e: number};

const shake = (frame: number, at: number, amp = 14) => {
  if (frame < at || frame > at + 14) {
    return 0;
  }
  const t = frame - at;
  return Math.sin(t * 2.7) * amp * Math.exp(-t / 4.5);
};

const Chip = ({text, frame}: {text: string; frame: number}) => {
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
    The Golden Age Atlas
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
        right: 62,
        bottom: 1060,
        padding: "10px 20px",
        border: `6px solid ${color}`,
        color,
        fontFamily: serif,
        fontSize: 34,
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

  return (
    <div
      style={{
        position: "absolute",
        left: 62,
        right: 62,
        bottom: 336,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 900,
          padding: "22px 28px",
          border: "1px solid rgba(201,164,92,.45)",
          background: "rgba(5,7,10,.58)",
          fontFamily: serif,
          fontSize: 42,
          lineHeight: 1.32,
          textAlign: "center",
          color: PAPER,
          textShadow: "0 2px 14px rgba(0,0,0,.8)",
        }}
      >
        {words.map((w, i) => {
          const isActive = i === active;
          const spoken = w.e <= t;
          return (
            <span
              key={`${w.w}-${i}`}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color: isActive ? GOLD : PAPER,
                opacity: isActive ? 1 : spoken ? 0.92 : 0.34,
                transform: isActive ? "scale(1.05)" : "scale(1)",
                textShadow: isActive
                  ? "0 0 22px rgba(201,164,92,.45)"
                  : "0 2px 14px rgba(0,0,0,.8)",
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
      left: 62,
      right: 62,
      bottom: 248,
      textAlign: "center",
      fontFamily: serif,
      fontSize: 18,
      letterSpacing: ".16em",
      textTransform: "uppercase",
      color: "rgba(236,228,210,.5)",
    }}
  >
    {text}
  </div>
);

const Headline = ({
  lines,
  accent,
  strikeFirst,
}: {
  lines: string[];
  accent?: string;
  strikeFirst?: boolean;
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const strike = interpolate(frame, [18, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 66,
        right: 60,
        bottom: 636,
        fontFamily: serif,
        fontSize: 112,
        lineHeight: 0.96,
        letterSpacing: "-.03em",
        textTransform: "uppercase",
        color: PAPER,
        textShadow: "0 4px 30px rgba(0,0,0,.75)",
      }}
    >
      {lines.map((line, i) => {
        const s = spring({
          frame: frame - 6 - i * 4,
          fps,
          config: {damping: 15, stiffness: 110},
        });
        const hasAccent = accent && line.includes(accent);
        const [before, after] = hasAccent ? line.split(accent) : ["", ""];
        return (
          <div
            key={line}
            style={{
              position: "relative",
              opacity: s,
              transform: `translateY(${interpolate(s, [0, 1], [44, 0])}px)`,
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
            {strikeFirst && i === 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: -6,
                  top: "54%",
                  height: 9,
                  width: `${strike * 100}%`,
                  background: RED,
                  boxShadow: "0 0 18px rgba(181,74,58,.65)",
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

type SegmentProps = {
  image: string;
  imagePos: string;
  chip: string;
  lines: string[];
  accent?: string;
  strikeFirst?: boolean;
  stamp: string;
  stampColor: string;
  stampAt: number;
  words: Word[];
  source: string;
  variant: "ink" | "strike" | "map";
  duration: number;
  shakeAt: number;
};

const Segment = ({
  image,
  imagePos,
  chip,
  lines,
  accent,
  strikeFirst,
  stamp,
  stampColor,
  stampAt,
  words,
  source,
  variant,
  duration,
  shakeAt,
}: SegmentProps) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, duration], [1.12, 1.26], {
    extrapolateRight: "clamp",
  });
  const snap = interpolate(frame, [0, 7], [1.055, 1], {
    extrapolateRight: "clamp",
  });
  const drift = interpolate(frame, [0, duration], [-16, 16], {
    extrapolateRight: "clamp",
  });
  const sx = shake(frame, shakeAt, 16);
  const sy = shake(frame, shakeAt, 10);

  const inkGrow = interpolate(frame, [14, 74], [0.55, 1.65], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const inkOpacity = interpolate(frame, [14, 62], [0, 0.8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ink2 = interpolate(frame, [30, 96], [0.5, 1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const drip = interpolate(frame, [18, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
          src={staticFile(image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: imagePos,
            transform: `scale(${zoom * snap}) translateX(${drift}px)`,
            filter: "sepia(.14) contrast(1.1) brightness(.79) saturate(.9)",
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(5,7,10,.62) 0%, rgba(5,7,10,.08) 30%, transparent 48%, rgba(5,7,10,.38) 64%, rgba(5,7,10,.93) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(120% 80% at 50% 46%, transparent 48%, rgba(0,0,0,.6) 100%)",
          }}
        />

        {variant === "ink" ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 250,
                left: -200,
                width: 1280,
                height: 780,
                background:
                  "radial-gradient(closest-side, rgba(0,0,0,.97), rgba(0,0,0,.86) 44%, rgba(0,0,0,0) 74%)",
                filter: "blur(30px)",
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
                filter: "blur(38px)",
                opacity: inkOpacity * 0.7,
                transform: `scale(${ink2})`,
                mixBlendMode: "multiply",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: -60,
                left: 470,
                width: 130,
                height: 560,
                background:
                  "linear-gradient(180deg, rgba(0,0,0,.98) 0%, rgba(0,0,0,.8) 55%, rgba(0,0,0,0) 100%)",
                filter: "blur(16px)",
                opacity: inkOpacity * 0.55,
                transform: `scaleY(${drip})`,
                transformOrigin: "top",
                mixBlendMode: "multiply",
              }}
            />
          </>
        ) : null}

        {variant === "map" ? (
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
      </div>

      <Chip text={chip} frame={frame} />
      <Brand />
      <Stamp text={stamp} color={stampColor} at={stampAt} />
      <Headline lines={lines} accent={accent} strikeFirst={strikeFirst} />
      <Karaoke words={words} />
      <Source text={source} />
    </AbsoluteFill>
  );
};

export const ShortHookA = () => {
  const frame = useCurrentFrame();

  const flash = Math.max(
    interpolate(frame, [138, 141, 144], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    interpolate(frame, [275, 278, 281], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <Sequence from={0} durationInFrames={142}>
        <Segment
          image="1918_Tigris_at_Baghdad_Iraq_by_Sven_Hedin_png.jpg"
          imagePos="center 55%"
          chip="Baghdad · 1258"
          lines={["THE TIGRIS", "RAN BLACK"]}
          accent="BLACK"
          stamp="Later Legend"
          stampColor={RED}
          stampAt={69}
          words={a1 as Word[]}
          source="Tigris at Baghdad, 1918 · Sven Hedin · public domain"
          variant="ink"
          duration={142}
          shakeAt={69}
        />
      </Sequence>

      <Sequence from={142} durationInFrames={137}>
        <Segment
          image="khwarizmi_algebra.jpg"
          imagePos="center 42%"
          chip="The Sources"
          lines={["THE LEGEND", "IS WRONG."]}
          strikeFirst
          stamp="Smaller Truth"
          stampColor={GOLD}
          stampAt={78}
          words={a2 as Word[]}
          source="The Algebra of Mohammed ben Musa · public domain"
          variant="strike"
          duration={137}
          shakeAt={78}
        />
      </Sequence>

      <Sequence from={279} durationInFrames={101}>
        <Segment
          image="round_city_baghdad.jpg"
          imagePos="center 48%"
          chip="Baghdad · 9th century"
          lines={["A PALACE", "LIBRARY."]}
          accent="LIBRARY."
          stamp="Most Likely"
          stampColor={GOLD}
          stampAt={16}
          words={a3 as Word[]}
          source="Round City of Baghdad · Guy Le Strange · public domain"
          variant="map"
          duration={101}
          shakeAt={16}
        />
      </Sequence>

      <Sequence from={0} durationInFrames={142}>
        <Audio src={staticFile("a1.mp3")} />
      </Sequence>
      <Sequence from={142} durationInFrames={137}>
        <Audio src={staticFile("a2.mp3")} />
      </Sequence>
      <Sequence from={279} durationInFrames={101}>
        <Audio src={staticFile("a3.mp3")} />
      </Sequence>

      <Audio src={staticFile("water.wav")} volume={0.16} />

      <Sequence from={4} durationInFrames={24}>
        <Audio src={staticFile("whoosh.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={136} durationInFrames={24}>
        <Audio src={staticFile("whoosh.wav")} volume={0.26} />
      </Sequence>
      <Sequence from={273} durationInFrames={24}>
        <Audio src={staticFile("whoosh.wav")} volume={0.26} />
      </Sequence>

      <Sequence from={69} durationInFrames={27}>
        <Audio src={staticFile("boom.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={220} durationInFrames={27}>
        <Audio src={staticFile("boom.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={295} durationInFrames={27}>
        <Audio src={staticFile("boom.wav")} volume={0.3} />
      </Sequence>

      <AbsoluteFill
        style={{backgroundColor: "#000", opacity: flash, pointerEvents: "none"}}
      />
    </AbsoluteFill>
  );
};