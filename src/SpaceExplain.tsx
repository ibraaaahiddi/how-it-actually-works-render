import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const INK = "#070B14";
const BLUE = "#35C3FF";
const AMBER = "#FF9E2C";
const FROST = "#E6ECF5";
const MUTED = "#8A97AB";
const display = "'Arial Black','Segoe UI Black',Inter,sans-serif";
const mono = "Consolas,'Courier New',monospace";

const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

const Watermark = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 14], [0, 0.9], {extrapolateRight: "clamp"});
  return (
    <div style={{position: "absolute", top: 128, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o}}>
      <div style={{display: "flex", alignItems: "center", gap: 12}}>
        <div style={{width: 12, height: 12, borderRadius: 999, background: AMBER, boxShadow: `0 0 14px ${AMBER}`}} />
        <span style={{fontFamily: mono, fontSize: 26, letterSpacing: 6, color: BLUE, textTransform: "uppercase"}}>How It Actually Works</span>
      </div>
    </div>
  );
};

const HookTitle = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame, fps, config: {damping: 16, stiffness: 120}});
  const out = interpolate(frame, [58, 80], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const opacity = Math.min(inS, out);
  const y = interpolate(inS, [0, 1], [40, 0]);
  return (
    <div style={{position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity, transform: `translateY(${y}px)`}}>
      <div style={{fontFamily: display, fontSize: 112, lineHeight: 0.95, color: FROST, textShadow: "0 6px 30px rgba(0,0,0,.75)"}}>YOUR SUIT IS</div>
      <div style={{fontFamily: display, fontSize: 112, lineHeight: 0.95, color: AMBER, textShadow: "0 8px 40px rgba(255,120,0,.45)"}}>A SPACECRAFT</div>
    </div>
  );
};

const EndCard = () => {
  const frame = useCurrentFrame();
  const start = 648;
  const o = interpolate(frame, [start, start + 24], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (frame < start) return null;
  return (
    <div style={{position: "absolute", inset: 0}}>
      <div style={{position: "absolute", inset: 0, background: INK, opacity: 0.62 * o}} />
      <div style={{position: "absolute", left: 0, right: 0, bottom: 380, textAlign: "center", opacity: o}}>
        <div style={{fontFamily: display, fontSize: 60, color: FROST, letterSpacing: 1}}>HOW IT ACTUALLY WORKS</div>
        <div style={{marginTop: 22, display: "flex", justifyContent: "center"}}>
          <div style={{background: AMBER, color: INK, fontFamily: display, fontSize: 40, padding: "14px 46px", borderRadius: 999, boxShadow: `0 8px 40px rgba(255,120,0,.45)`}}>SUBSCRIBE</div>
        </div>
        <div style={{marginTop: 18, fontFamily: mono, fontSize: 22, letterSpacing: 3, color: MUTED}}>NEW EXPLAINER EVERY WEEK</div>
      </div>
    </div>
  );
};

const ProgressBar = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = frame / durationInFrames;
  return (
    <div style={{position: "absolute", left: 0, bottom: 0, height: 7, width: `${p * 100}%`, background: `linear-gradient(90deg, ${BLUE}, ${AMBER})`}} />
  );
};

export const SpaceExplain: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <OffthreadVideo src={staticFile("space_combined.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      <Audio src={staticFile("space_combined.mp4")} />
      <Watermark />
      <Sequence from={0} durationInFrames={84}>
        <HookTitle />
      </Sequence>
      <EndCard />
      <ProgressBar />
    </AbsoluteFill>
  );
};