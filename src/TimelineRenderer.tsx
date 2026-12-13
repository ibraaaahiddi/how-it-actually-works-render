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

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;

type StorySegment = {
  id: string;
  img: string;
  path?: string;
  start_s: number;
  duration_s: number;
  frames: number;
  from: number;
  track: number;
  opacity: number;
  scale: number;
  x: number;
  y: number;
  rotation: number;
  keyframes: Array<{
    w: string;
    s: number;
    e: number;
    scale?: number;
    x?: number;
    y?: number;
    opacity?: number;
    rotation?: number;
  }>;
  transition_in?: "fade" | "slide" | "wipe" | null;
  transition_in_duration?: number;
  transition_out?: "fade" | "slide" | "wipe" | null;
  transition_out_duration?: number;
};

const story = storyData as unknown as StorySegment[];

const totalDuration = story.reduce(
  (acc, seg) => Math.max(acc, seg.from + seg.frames),
  0,
);

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

// Spring presets for motion design quality
const SPRING_SNAPPY = { damping: 22, stiffness: 200, mass: 0.8 };
const SPRING_SMOOTH = { damping: 28, stiffness: 140, mass: 1.0 };
const SPRING_BOUNCY = { damping: 16, stiffness: 240, mass: 0.6 };

// Easing helpers
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// Transition: fade in/out
function TransitionFade({
  f,
  local,
  duration,
  direction,
}: {
  f: number;
  local: number;
  duration: number;
  direction: "in" | "out";
}) {
  if (direction === "in") {
    const p = interpolate(local, [0, duration], [0, 1], clamp);
    return <AbsoluteFill style={{ opacity: p, backgroundColor: "#000" }} />;
  }
  const p = interpolate(local, [0, duration], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: p, backgroundColor: "#000" }} />;
}

// Transition: slide (push from side)
function TransitionSlide({
  f,
  local,
  duration,
  direction,
}: {
  f: number;
  local: number;
  duration: number;
  direction: "in" | "out";
}) {
  const dir = direction === "in" ? -1 : 1;
  const p = interpolate(local, [0, duration], [0, 1], {
    ...clamp,
    easing: easeOut,
  });
  return (
    <AbsoluteFill
      style={{
        opacity: p,
        transform: `translateX(${(1 - p) * dir * 200}px)`,
      }}
    />
  );
}

// Kinetic text from keyframes — word pops in with spring
function KineticWords({
  keyframes,
  segmentStartFrame,
  segmentDuration,
}: {
  keyframes: StorySegment["keyframes"];
  segmentStartFrame: number;
  segmentDuration: number;
}) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {keyframes.map((kf) => {
        const startFrame = segmentStartFrame + Math.round((kf.s / 1000) * fps);
        const endFrame = segmentStartFrame + Math.round((kf.e / 1000) * fps);
        const active = f >= startFrame && f <= endFrame;
        const justStarted = f >= startFrame && f < startFrame + 12;

        if (!active && !justStarted) return null;

        const age = justStarted ? f - startFrame : f - startFrame;
        const pop = justStarted
          ? spring({ frame: age, fps, config: SPRING_BOUNCY })
          : 1;

        const scale = interpolate(pop, [0, 1], [0.6, 1.15], clamp);
        const opacity = justStarted ? pop : 1;
        const blur = justStarted
          ? interpolate(pop, [0, 1], [8, 0], clamp)
          : 0;

        return (
          <div
            key={kf.w}
            style={{
              position: "absolute",
              top: kf.y ?? 600,
              left: kf.x ?? WIDTH / 2,
              transform: `translate(-50%, -50%) scale(${scale})`,
              opacity,
              filter: `blur(${blur}px)`,
              fontFamily:
                "HalalETF, Segoe UI Bold, Segoe UI Semibold, system-ui, -apple-system, sans-serif",
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "#F4F4F5",
              textShadow: "0 2px 20px rgba(0,0,0,0.8)",
              whiteSpace: "pre",
            }}
          >
            {kf.w}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

// Single segment renderer — one clip on the timeline
function SegmentRenderer({ seg }: { seg: StorySegment }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = f - seg.from;
  const active = local >= 0 && local < seg.frames;

  if (!active) return null;

  // Clip progress 0->1 across its duration
  const progress = interpolate(local, [0, seg.frames], [0, 1], clamp);

  // Base transform from clip properties + keyframe animation
  const baseScale = seg.scale;
  const baseX = seg.x;
  const baseY = seg.y;
  const baseRotation = seg.rotation;
  const baseOpacity = seg.opacity;

  // Animate toward keyframe values if keyframes exist
  let animatedScale = baseScale;
  let animatedX = baseX;
  let animatedY = baseY;
  let animatedRotation = baseRotation;
  let animatedOpacity = baseOpacity;

  if (seg.keyframes && seg.keyframes.length > 0) {
    const activeKf = seg.keyframes.find(
      (k) => f >= seg.from + Math.round((k.s / 1000) * fps) &&
        f <= seg.from + Math.round((k.e / 1000) * fps),
    );
    if (activeKf) {
      const kfProgress = interpolate(
        f - (seg.from + Math.round((activeKf.s / 1000) * fps)),
        [0, Math.round(((activeKf.e - activeKf.s) / 1000) * fps)],
        [0, 1],
        clamp,
      );
      animatedScale = interpolate(
        kfProgress,
        [0, 1],
        [baseScale, activeKf.scale ?? baseScale],
        clamp,
      );
      animatedX = interpolate(
        kfProgress,
        [0, 1],
        [baseX, activeKf.x ?? baseX],
        clamp,
      );
      animatedY = interpolate(
        kfProgress,
        [0, 1],
        [baseY, activeKf.y ?? baseY],
        clamp,
      );
      animatedRotation = interpolate(
        kfProgress,
        [0, 1],
        [baseRotation, activeKf.rotation ?? baseRotation],
        clamp,
      );
      animatedOpacity = interpolate(
        kfProgress,
        [0, 1],
        [baseOpacity, activeKf.opacity ?? baseOpacity],
        clamp,
      );
    }
  }

  // Slow camera drift (Ken Burns style) across the segment
  const driftScale = 1 + 0.06 * progress;
  const driftX = Math.sin((local / seg.frames) * Math.PI) * 12;
  const driftY = Math.cos((local / seg.frames) * Math.PI) * 8;

  // Transition in
  const tinDur = seg.transition_in_duration ?? 0.5;
  const tinFrames = Math.round(tinDur * fps);
  let transitionIn = null;
  if (local < tinFrames && seg.transition_in) {
    if (seg.transition_in === "fade") {
      transitionIn = <TransitionFade f={f} local={local} duration={tinFrames} direction="in" />;
    } else if (seg.transition_in === "slide") {
      transitionIn = <TransitionSlide f={f} local={local} duration={tinFrames} direction="in" />;
    }
  }

  // Transition out
  const toutDur = seg.transition_out_duration ?? 0.5;
  const toutFrames = Math.round(toutDur * fps);
  let transitionOut = null;
  if (local > seg.frames - toutFrames && seg.transition_out) {
    if (seg.transition_out === "fade") {
      transitionOut = <TransitionFade f={f} local={local - (seg.frames - toutFrames)} duration={toutFrames} direction="out" />;
    } else if (seg.transition_out === "slide") {
      transitionOut = <TransitionSlide f={f} local={local - (seg.frames - toutFrames)} duration={toutFrames} direction="out" />;
    }
  }

  const mediaSrc = resolveMedia(seg);
  const isVideo = /\.(mp4|webm|mov)$/i.test(seg.img);

  return (
    <AbsoluteFill
      style={{
        opacity: animatedOpacity * progress,
        transform: `translate(${animatedX + driftX}px, ${animatedY + driftY}px) scale(${animatedScale * driftScale}) rotate(${animatedRotation}deg)`,
      }}
    >
      {transitionIn}
      <Img
        src={mediaSrc}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <KineticWords
        keyframes={seg.keyframes}
        segmentStartFrame={seg.from}
        segmentDuration={seg.frames}
      />
      {transitionOut}
    </AbsoluteFill>
  );
}

// Resolve media path: prefer explicit path, fall back to public/assets/
function resolveMedia(seg: StorySegment): string {
  if (seg.path) {
    return seg.path;
  }
  return staticFile(`assets/${seg.img}`);
}

export const TimelineRenderer = () => {
  const f = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0F", width: WIDTH, height: HEIGHT }}>
      {story.map((seg) => (
        <Sequence key={seg.id} from={seg.from} durationInFrames={seg.frames}>
          <SegmentRenderer seg={seg} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
