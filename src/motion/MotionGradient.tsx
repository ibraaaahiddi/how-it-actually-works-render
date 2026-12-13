import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {Badge} from "./Badge";
import {GradientBackdrop} from "./GradientBackdrop";

export const MotionGradient: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: "#05040f"}}>
      <GradientBackdrop
        time={frame / fps}
        color1="#050816"
        color2="#0ea5e9"
        color3="#7c3aed"
        brightness={1.05}
      />
      <Badge label="Shader Gradient" lib="@shadergradient/react 2.4.20" />
    </AbsoluteFill>
  );
};
