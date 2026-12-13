import LiquidGlass from "liquid-glass-react";
import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {Badge} from "./Badge";

export const MotionGlass: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const x = 50 + Math.sin(t * 0.9) * 8;
  const y = 46 + Math.cos(t * 0.7) * 6;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x}% ${y}%, #2563eb 0%, #0b1224 38%, #04050c 100%)`,
      }}
    >
      {/* Bright shapes behind the glass so refraction/aberration is visible */}
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: "26%",
            top: "32%",
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "radial-gradient(circle, #22d3ee 0%, #0891b2 60%, transparent 72%)",
            filter: "blur(2px)",
            opacity: 0.95,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "52%",
            top: "44%",
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "radial-gradient(circle, #a855f7 0%, #6d28d9 60%, transparent 72%)",
            filter: "blur(2px)",
            opacity: 0.95,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "40%",
            top: "24%",
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "radial-gradient(circle, #fbbf24 0%, #d97706 60%, transparent 72%)",
            filter: "blur(2px)",
            opacity: 0.9,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill>
        <LiquidGlass
          mode="standard"
          cornerRadius={32}
          displacementScale={90}
          blurAmount={0.14}
          saturation={1.6}
          aberrationIntensity={2.5}
          elasticity={0.3}
          padding="56px 72px"
          overLight={false}
          style={{position: "absolute", left: "50%", top: "50%"}}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontFamily:
                "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            }}
          >
            <div style={{fontSize: 18, letterSpacing: 12, color: "#67e8f9"}}>
              J.A.R.V.I.S.
            </div>
            <div style={{fontSize: 62, fontWeight: 800, color: "#f8fafc", lineHeight: 1.05}}>
              Liquid Glass
            </div>
            <div style={{fontSize: 20, color: "#e2e8f0"}}>
              refraction, blur, saturation, chromatic aberration
            </div>
          </div>
        </LiquidGlass>
      </AbsoluteFill>
      <Badge label="Glass Panel" lib="liquid-glass-react 1.1.1" />
    </AbsoluteFill>
  );
};
