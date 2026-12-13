import {LiquidMetal} from "@paper-design/shaders-react";
import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {Badge} from "./Badge";
import {GradientBackdrop} from "./GradientBackdrop";

/**
 * A production-shaped title card built from the motion kit:
 *  - ShaderGradient animated backdrop
 *  - LiquidMetal (paper-design liquid-logo effect) centerpiece
 *  - liquid-glass-react lower-third panel
 *
 * Use as an intro/outro card by rendering this composition, or copy the JSX
 * into any existing composition.
 */
export const MotionTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;

  const cardIn = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });
  const cardY = interpolate(cardIn, [0, 1], [40, 0]);

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );

  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      <GradientBackdrop
        time={t}
        color1="#04030f"
        color2="#0ea5e9"
        color3="#7c3aed"
        strength={2.6}
        density={1.5}
      >
        <AbsoluteFill>
          <LiquidMetal
            shape="metaballs"
            width="100%"
            height="100%"
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.55,
              mixBlendMode: "screen",
            }}
            frame={frame}
            speed={1}
            colorBack="#04030f"
            colorTint="#67e8f9"
            repetition={4}
            softness={0.6}
            distortion={0.3}
            contour={0.55}
            shiftRed={0.1}
            shiftBlue={-0.1}
            angle={35}
          />
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 28,
            fontFamily:
              "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          }}
        >
          <div
            style={{
              transform: `translateY(${cardY}px)`,
              opacity: cardIn,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 16,
                letterSpacing: 14,
                color: "#a5f3fc",
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              Make Your Own
            </div>
            <div
              style={{
                fontSize: 108,
                fontWeight: 900,
                letterSpacing: 6,
                color: "#f8fafc",
                lineHeight: 1,
                textShadow: "0 0 40px rgba(34,211,238,0.55)",
              }}
            >
              JARVIS
            </div>
          </div>

          <div
            style={{
              opacity: cardIn,
              transform: `translateY(${cardY}px)`,
              padding: "18px 34px",
              borderRadius: 18,
              border: "1px solid rgba(148,163,184,0.35)",
              background: "rgba(2,6,23,0.55)",
              backdropFilter: "blur(14px)",
              color: "#cbd5e1",
              fontSize: 22,
              letterSpacing: 2,
            }}
          >
            Motion title card - gradient + liquid metal + glass
          </div>
        </AbsoluteFill>
      </GradientBackdrop>
      <Badge label="Motion Title" lib="GradientBackdrop + LiquidMetal + glass panel" />
    </AbsoluteFill>
  );
};
