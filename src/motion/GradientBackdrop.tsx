import "./threeCompat";
import {ShaderGradient, ShaderGradientCanvas} from "@shadergradient/react";
import React, {useEffect, useState} from "react";
import {AbsoluteFill, continueRender, delayRender} from "remotion";

export type GradientBackdropProps = {
  /** Animation time in seconds. Drive with useCurrentFrame()/fps. */
  time: number;
  color1?: string;
  color2?: string;
  color3?: string;
  type?: "plane" | "sphere" | "waterPlane";
  speed?: number;
  strength?: number;
  density?: number;
  frequency?: number;
  amplitude?: number;
  brightness?: number;
  grain?: boolean;
  pixelDensity?: number;
  children?: React.ReactNode;
};

/**
 * Reusable full-bleed animated gradient powered by @shadergradient/react.
 *
 * Two non-obvious requirements are handled here:
 * 1. threeCompat must be imported (it re-registers 7 ShaderChunks that three
 *    0.187 removed but shadergradient still includes).
 * 2. shadergradient draws on its own rAF loop and never tells Remotion to wait,
 *    so without delayRender the first capture is a blank canvas.
 */
export const GradientBackdrop: React.FC<GradientBackdropProps> = ({
  time,
  color1 = "#050816",
  color2 = "#0ea5e9",
  color3 = "#7c3aed",
  type = "waterPlane",
  speed = 0.4,
  strength = 2.4,
  density = 1.35,
  frequency = 5,
  amplitude = 1.1,
  brightness = 1.15,
  grain = true,
  pixelDensity = 1,
  children,
}) => {
  const [handle] = useState(() => delayRender("gradient-backdrop-first-frame"));

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    const tick = () => {
      frames += 1;
      if (frames >= 4) {
        continueRender(handle);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [handle]);

  return (
    <AbsoluteFill style={{backgroundColor: color1}}>
      <ShaderGradientCanvas
        style={{position: "absolute", inset: 0, width: "100%", height: "100%"}}
        pixelDensity={pixelDensity}
        preserveDrawingBuffer
        powerPreference="high-performance"
        pointerEvents="none"
      >
        <ShaderGradient
          control="props"
          type={type}
          animate="off"
          range="disabled"
          uTime={time}
          uSpeed={speed}
          uStrength={strength}
          uDensity={density}
          uFrequency={frequency}
          uAmplitude={amplitude}
          color1={color1}
          color2={color2}
          color3={color3}
          brightness={brightness}
          grain={grain ? "on" : "off"}
          grainBlending={0.12}
          lightType="3d"
          cDistance={3.6}
          cPolarAngle={90}
          cAzimuthAngle={180}
        />
      </ShaderGradientCanvas>
      {children}
    </AbsoluteFill>
  );
};
