import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const GOLD = "#c9a45c";
const PAPER = "#ece4d2";

const serif = 'Georgia, "Times New Roman", "DejaVu Serif", serif';

export const Scene01C: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const camera = interpolate(frame, [0, durationInFrames], [1.0, 1.035], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  const bgScale = interpolate(frame, [0, durationInFrames], [1.06, 1.16], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const bgShift = interpolate(frame, [0, durationInFrames], [-18, 14], {
    extrapolateRight: "clamp",
  });

  const hookSpring = spring({frame, fps, config: {damping: 14, mass: 1.1, stiffness: 90}});
  const headlineY = interpolate(hookSpring, [0, 1], [56, 0]);
  const headlineScale = interpolate(hookSpring, [0, 1], [0.975, 1]);

  const subSpring = spring({frame: frame - 8, fps, config: {damping: 16, stiffness: 90}});
  const etymologySpring = spring({frame: frame - 16, fps, config: {damping: 16, stiffness: 80}});
  const sourceOpacity = interpolate(frame, [52, 72], [0, 0.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const captionIn = interpolate(frame, [10, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const wordPop = interpolate(frame, [28, 34, 44], [1, 1.14, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const captionLine = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{backgroundColor: "#070a0f", overflow: "hidden"}}>
      <AbsoluteFill style={{transform: `scale(${camera})`}}>
        <div
          style={{
            position: "absolute",
            inset: "-4%",
            backgroundImage: `url(${staticFile("dixit_text.jpg")})`,
            backgroundSize: "cover",
            backgroundPosition: "center 20%",
            opacity: 0.5,
            filter: "sepia(.18) contrast(1.06) brightness(.68) saturate(.82)",
            transform: `scale(${bgScale}) translateX(${bgShift}px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(680px 520px at 72% 42%, rgba(201,164,92,.18), transparent 68%), radial-gradient(900px 760px at 78% 52%, rgba(5,7,10,.92), rgba(5,7,10,.55) 55%, transparent 78%), radial-gradient(1200px 900px at 22% 50%, rgba(84,112,126,.18), transparent 70%), linear-gradient(135deg, #05070a 0%, #0a0f15 48%, #070a0f 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            padding: "96px 110px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            color: PAPER,
            fontFamily: serif,
          }}
        >
          <div
            style={{
              fontSize: 15,
              letterSpacing: ".34em",
              textTransform: "uppercase",
              color: GOLD,
              opacity: interpolate(hookSpring, [0, 1], [0, 1]),
            }}
          >
            Baghdad · 9th century
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: 188,
              lineHeight: 0.92,
              letterSpacing: "-.045em",
              textTransform: "uppercase",
              color: PAPER,
              transform: `translateY(${headlineY}px) scale(${headlineScale})`,
              opacity: interpolate(hookSpring, [0, 1], [0, 1]),
              textShadow: "0 3px 34px rgba(0,0,0,.65)",
            }}
          >
            Algorithm
          </div>

          <div
            style={{
              marginTop: 30,
              fontSize: 18,
              letterSpacing: ".3em",
              textTransform: "uppercase",
              color: "rgba(236,228,210,.84)",
              opacity: interpolate(subSpring, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(subSpring, [0, 1], [18, 0])}px)`,
            }}
          >
            A word. A man. A myth.
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 64,
            right: 84,
            fontSize: 13,
            letterSpacing: ".34em",
            textTransform: "uppercase",
            color: "rgba(236,228,210,.6)",
            fontFamily: serif,
          }}
        >
          The word
        </div>

        <div
          style={{
            position: "absolute",
            right: 110,
            top: "34%",
            width: 430,
            border: "1px solid rgba(201,164,92,.55)",
            padding: "22px 26px",
            background: "rgba(7,10,15,.42)",
            fontFamily: serif,
            opacity: interpolate(etymologySpring, [0, 1], [0, 1]),
            transform: `translateX(${interpolate(etymologySpring, [0, 1], [36, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: 13,
              letterSpacing: ".22em",
              textTransform: "uppercase",
              color: GOLD,
              marginBottom: 14,
            }}
          >
            Etymology
          </div>
          {[
            ["al-Khwārizmī", "the scholar, c. 780–850"],
            ["Algoritmi", "Latin transliteration"],
            ["algorithm", "the word we use today"],
          ].map(([term, note], i) => {
            const rowSpring = spring({
              frame: frame - 18 - i * 5,
              fps,
              config: {damping: 16, stiffness: 90},
            });
            return (
              <div
                key={term}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 12,
                  padding: "7px 0",
                  borderTop: i === 0 ? "none" : "1px solid rgba(201,164,92,.22)",
                  opacity: interpolate(rowSpring, [0, 1], [0, 1]),
                  transform: `translateY(${interpolate(rowSpring, [0, 1], [14, 0])}px)`,
                }}
              >
                <span
                  style={{
                    fontSize: i === 2 ? 30 : 24,
                    color: i === 2 ? GOLD : PAPER,
                    fontStyle: i === 1 ? "italic" : "normal",
                  }}
                >
                  {term}
                </span>
                <span
                  style={{
                    fontSize: 13,
                    letterSpacing: ".08em",
                    color: "rgba(236,228,210,.55)",
                  }}
                >
                  {note}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute",
            left: 110,
            bottom: 120,
            opacity: sourceOpacity,
            fontSize: 12,
            letterSpacing: ".16em",
            textTransform: "uppercase",
            color: PAPER,
            fontFamily: serif,
          }}
        >
          Latin translation of al-Khwarizmi · Cambridge University Library
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 44,
            display: "flex",
            justifyContent: "center",
            opacity: captionIn,
            fontFamily: serif,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              padding: "12px 26px",
              border: "1px solid rgba(201,164,92,.4)",
              background: "rgba(5,7,10,.78)",
              transform: `translateY(${interpolate(captionLine, [0, 1], [22, 0])}px)`,
            }}
          >
            <span
              style={{
                fontSize: 15,
                letterSpacing: ".18em",
                textTransform: "uppercase",
                color: "rgba(236,228,210,.72)",
              }}
            >
              The word
            </span>
            <span
              style={{
                fontSize: 30,
                color: GOLD,
                transform: `scale(${wordPop})`,
                display: "inline-block",
                letterSpacing: ".02em",
              }}
            >
              algorithm
            </span>
            <span
              style={{
                fontSize: 15,
                letterSpacing: ".18em",
                textTransform: "uppercase",
                color: "rgba(236,228,210,.72)",
              }}
            >
              comes from a man in Baghdad
            </span>
          </div>
        </div>
      </AbsoluteFill>

      <Audio src={staticFile("c_1.mp3")} />
    </AbsoluteFill>
  );
};