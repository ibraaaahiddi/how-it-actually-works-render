import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {MotionFiber} from "./motion/MotionFiber";
import {MotionGlass} from "./motion/MotionGlass";
import {MotionGradient} from "./motion/MotionGradient";
import {MotionLiquidLogo} from "./motion/MotionLiquidLogo";

/**
 * MotionKit — one composition that proves all four motion-design libraries
 * render inside the Remotion pipeline:
 *   1. @react-three/fiber + three  (3D)
 *   2. @shadergradient/react        (WebGL gradient)
 *   3. @paper-design/shaders-react  (liquid-logo liquid metal)
 *   4. liquid-glass-react           (glass refraction UI)
 *
 * Each block is 120 frames (4 s at 30 fps), total 480 frames (16 s).
 */
export const MotionKit: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: "#04060f"}}>
      <Sequence durationInFrames={120} name="1-fiber">
        <MotionFiber />
      </Sequence>
      <Sequence from={120} durationInFrames={120} name="2-gradient">
        <MotionGradient />
      </Sequence>
      <Sequence from={240} durationInFrames={120} name="3-liquid-logo">
        <MotionLiquidLogo />
      </Sequence>
      <Sequence from={360} durationInFrames={120} name="4-glass">
        <MotionGlass />
      </Sequence>
    </AbsoluteFill>
  );
};
