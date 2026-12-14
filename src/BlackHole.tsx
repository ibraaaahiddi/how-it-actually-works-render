import React, {useMemo} from "react";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";

// Every animation is a function of the frame: chunked renders match a single render.
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const starField = (() => {
  const points = new Float32Array(1600 * 3);
  for (let i = 0; i < 1600; i++) {
    points[i * 3] = (rand(i * 3) - 0.5) * 36;
    points[i * 3 + 1] = (rand(i * 3 + 1) - 0.5) * 36;
    points[i * 3 + 2] = -8 - rand(i * 3 + 2) * 18;
  }
  return points;
})();

const diskVertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const diskFragment = `
  varying vec2 vUv;
  uniform float uTime;
  float noise(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7))) * 43758.5453); }
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float angle = atan(p.y, p.x);
    float bands = sin(r * 85.0 - angle * 5.0 - uTime * 0.7) * 0.5 + 0.5;
    float wisps = sin(r * 145.0 + angle * 9.0 - uTime * 1.2) * 0.5 + 0.5;
    float edge = (1.0 - smoothstep(0.73, 0.98, r)) * smoothstep(0.27, 0.38, r);
    float turbulence = 0.35 + 0.45 * bands + 0.2 * wisps;
    vec3 color = mix(vec3(0.38, 0.035, 0.005), vec3(1.0, 0.32, 0.035), turbulence);
    color += vec3(1.0, 0.65, 0.28) * pow(1.0 - smoothstep(0.31, 0.65, r), 2.0) * 1.7;
    gl_FragColor = vec4(color, edge * (0.55 + 0.45 * turbulence));
  }
`;

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const time = frame / 30;
  const diskUniforms = useMemo(() => ({uTime: {value: 0}}), []);
  diskUniforms.uTime.value = time;
  const approach = interpolate(frame, [0, 360], [0, 1], clamp);
  const stretch = interpolate(frame, [180, 380], [0, 1], clamp);
  const starFade = interpolate(frame, [340, 490], [1, 0], clamp);
  const streamStrength = interpolate(frame, [220, 400, 680, 780], [0, 1, 1, 0.15], clamp);
  const streamPositions = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) {
    const t = ((i / 220 + time * 0.075) % 1);
    const a = 2.7 + t * 8.5;
    const r = 2.45 - t * 1.45;
    const spread = (rand(i + 500) - 0.5) * (0.12 + t * 0.14);
    streamPositions[i * 3] = Math.cos(a) * (r + spread);
    streamPositions[i * 3 + 1] = Math.sin(a) * (r + spread) * 0.54 + 0.25;
    streamPositions[i * 3 + 2] = 0.35 + Math.sin(a) * r * 0.2;
  }
  const starX = -2.45 + approach * 1.15;
  const starY = 2.6 - approach * 1.35;
  const zoom = interpolate(frame, [0, 500, 900], [0.88, 1.07, 1.17], clamp);
  return (
    <>
      <ambientLight intensity={0.8} />
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[starField, 3]} /></bufferGeometry>
        <pointsMaterial color="#cadfff" size={0.035} transparent opacity={0.8} sizeAttenuation />
      </points>
      <group scale={zoom} position={[0, -0.15, 0]} rotation={[0, 0, -0.12]}>
        {/* The disk is tilted in 3D; the opaque sphere naturally masks its far side. */}
        <mesh rotation={[1.05, 0, 0]}>
          <planeGeometry args={[7.7, 7.7]} />
          <shaderMaterial vertexShader={diskVertex} fragmentShader={diskFragment} uniforms={diskUniforms} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh><sphereGeometry args={[1.08, 64, 48]} /><meshBasicMaterial color="#010208" /></mesh>
        <mesh scale={1.02}><sphereGeometry args={[1.08, 64, 48]} /><meshBasicMaterial color="#13101a" side={THREE.BackSide} /></mesh>
        <points>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[streamPositions, 3]} /></bufferGeometry>
          <pointsMaterial color="#ffb15c" size={0.075} transparent opacity={streamStrength} depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
        <group position={[starX, starY, 0.7]} rotation={[0, 0, 0.72]} scale={[1 + stretch * 2.4, 1 - stretch * 0.45, 1]}>
          <mesh><sphereGeometry args={[0.30 * starFade, 32, 24]} /><meshBasicMaterial color="#fff7d4" /></mesh>
          <mesh><sphereGeometry args={[0.44 * starFade, 32, 24]} /><meshBasicMaterial color="#ff9a39" transparent opacity={0.22 * starFade} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          <mesh><sphereGeometry args={[0.7 * starFade, 32, 24]} /><meshBasicMaterial color="#ff6820" transparent opacity={0.09 * starFade} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        </group>
      </group>
    </>
  );
};

const captions = [
  {from: 0, to: 145, top: "THE UNIVERSE IS BRUTAL", main: "THIS STAR\nIS DOOMED."},
  {from: 145, to: 300, top: "A COSMIC DEATH SPIRAL", main: "GRAVITY\nTAKES HOLD."},
  {from: 300, to: 465, top: "STRETCHED BY GRAVITY", main: "TORN INTO\nA STREAM."},
  {from: 465, to: 610, top: "THE POINT OF NO RETURN", main: "NOT EVEN LIGHT\nCAN ESCAPE."},
  {from: 610, to: 750, top: "A TIDAL DISRUPTION EVENT", main: "A STAR\nUNMADE."},
  {from: 750, to: 900, top: "HOW IT ACTUALLY WORKS", main: "THE UNIVERSE\nDOESN'T BLINK."},
];

export const BlackHole: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find((c) => frame >= c.from && frame < c.to) ?? captions[0];
  const opacity = interpolate(frame, [cue.from, cue.from + 10, cue.to - 10, cue.to], [0, 1, 1, 0], clamp);
  const fadeOut = interpolate(frame, [875, 899], [1, 0], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: "#03040b", color: "white", fontFamily: "Arial, sans-serif", overflow: "hidden"}}>
      <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 51%, #301221 0%, #0a1020 31%, #03040b 70%)"}} />
      <ThreeCanvas width={1080} height={1920} camera={{position: [0, 0, 12], fov: 42, near: 0.1, far: 100}} gl={{antialias: true, alpha: true}} style={{position: "absolute", inset: 0}}><Scene /></ThreeCanvas>
      <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(2,3,9,.66), transparent 28%, transparent 65%, rgba(2,3,9,.9))", pointerEvents: "none"}} />
      <AbsoluteFill style={{padding: "105px 74px 116px", justifyContent: "space-between", opacity: fadeOut}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 22, letterSpacing: 5, fontWeight: 700, color: "#d4d5e1"}}><span>HOW IT ACTUALLY WORKS</span><span style={{color: "#ff9b52"}}>✦</span></div>
        <div style={{opacity, transform: `translateY(${(1 - opacity) * 18}px)`}}>
          <div style={{fontSize: 25, letterSpacing: 5, fontWeight: 700, color: "#ffad70", marginBottom: 20}}>{cue.top}</div>
          <div style={{whiteSpace: "pre-line", fontSize: 90, letterSpacing: -3, lineHeight: 0.98, fontWeight: 900, textShadow: "0 5px 30px rgba(0,0,0,.8)"}}>{cue.main}</div>
          <div style={{width: 90, height: 5, backgroundColor: "#ff9857", marginTop: 34}} />
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("black-hole-narration.mp3")} startFrom={0} volume={1} />
      <Audio src={staticFile("bed.wav")} volume={(f) => 0.10 * interpolate(f, [0, 30, 840, 899], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
