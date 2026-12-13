import {ThreeCanvas} from "@remotion/three";
import React, {useMemo} from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {Badge} from "./Badge";

const Orb: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const rings = useMemo(() => [0, 1, 2], []);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 3, 6]} intensity={160} color="#67e8f9" />
      <pointLight position={[-5, -2, 4]} intensity={110} color="#a78bfa" />
      <group rotation={[t * 0.35, t * 0.6, Math.sin(t) * 0.15]}>
        <mesh>
          <icosahedronGeometry args={[1.55, 2]} />
          <meshStandardMaterial
            color="#0ea5e9"
            wireframe
            emissive="#22d3ee"
            emissiveIntensity={0.9}
            roughness={0.2}
          />
        </mesh>
        <mesh scale={0.72}>
          <icosahedronGeometry args={[1.55, 1]} />
          <meshStandardMaterial
            color="#7c3aed"
            metalness={0.85}
            roughness={0.18}
            emissive="#4c1d95"
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>
      {rings.map((i) => (
        <mesh
          key={i}
          rotation={[Math.PI / 2 + i * 0.45, t * (0.4 + i * 0.25), i * 0.7]}
        >
          <torusGeometry args={[2.3 + i * 0.35, 0.015, 12, 220]} />
          <meshBasicMaterial color={i % 2 === 0 ? "#22d3ee" : "#a78bfa"} />
        </mesh>
      ))}
    </>
  );
};

export const MotionFiber: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: "#04060f"}}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{position: [0, 0, 6.5], fov: 45}}
        gl={{antialias: true}}
      >
        <Orb />
      </ThreeCanvas>
      <Badge label="Fiber Orb" lib="@react-three/fiber 9.8.2 + three 0.187.0" />
    </AbsoluteFill>
  );
};
