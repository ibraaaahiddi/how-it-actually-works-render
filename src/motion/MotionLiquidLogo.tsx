import {LiquidMetal} from "@paper-design/shaders-react";
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {Badge} from "./Badge";

export const MotionLiquidLogo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: "#04030a"}}>
      <LiquidMetal
        shape="metaballs"
        width="100%"
        height="100%"
        style={{position: "absolute", inset: 0}}
        frame={frame}
        speed={1}
        colorBack="#04030a"
        colorTint="#22d3ee"
        repetition={5}
        softness={0.55}
        distortion={0.35}
        contour={0.6}
        shiftRed={0.12}
        shiftBlue={-0.12}
        angle={35}
      />
      <Badge
        label="Liquid Logo"
        lib="paper-design liquid-logo -> @paper-design/shaders-react 0.0.82 (LiquidMetal)"
      />
    </AbsoluteFill>
  );
};
