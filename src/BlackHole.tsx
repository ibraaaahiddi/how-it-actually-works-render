import React, {useMemo} from "react";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const lerp = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);
const random = (i: number) => { const n = Math.sin(i * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

const stars = (() => {
  const positions = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    positions[i * 3] = (random(i * 3) - .5) * 44;
    positions[i * 3 + 1] = (random(i * 3 + 1) - .5) * 44;
    positions[i * 3 + 2] = -8 - random(i * 3 + 2) * 20;
  }
  return positions;
})();

const vertex = `varying vec2 vUv; varying vec3 vNormal; void main(){vUv=uv; vNormal=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const sunShader = `
 varying vec2 vUv; varying vec3 vNormal; uniform float uTime;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec2 p=vUv*vec2(14.,8.); float n=noise(p+vec2(uTime*.04,0.))*0.6+noise(p*3.-uTime*.08)*0.4;
 float limb=pow(1.-abs(dot(normalize(vNormal),vec3(0.,0.,1.))),2.);
 vec3 c=mix(vec3(0.95,0.22,0.015),vec3(1.,0.92,0.63),smoothstep(.18,.9,n)); c+=vec3(1.,.25,.02)*limb*.4;
 gl_FragColor=vec4(c,1.);}`;
const diskShader = `
 varying vec2 vUv; uniform float uTime;
 void main(){vec2 p=(vUv-.5)*2.; float r=length(p), a=atan(p.y,p.x);
 float bands=.5+.5*sin(r*92.-a*7.-uTime*1.3); float wisps=.5+.5*sin(r*155.+a*4.-uTime*.8);
 float edge=(1.-smoothstep(.78,.99,r))*smoothstep(.27,.36,r); float t=.25+.5*bands+.25*wisps;
 vec3 c=mix(vec3(.38,.022,.004),vec3(1.,.26,.02),t); c+=vec3(1.,.72,.35)*pow(1.-smoothstep(.30,.68,r),2.)*1.8;
 gl_FragColor=vec4(c,edge*(.65+.35*t));}`;

const Sun: React.FC<{scale?: [number, number, number]; frame: number}> = ({scale = [1, 1, 1], frame}) => {
  const uniforms = useMemo(() => ({uTime: {value: 0}}), []);
  uniforms.uTime.value = frame / 30;
  return <group scale={scale}>
    <mesh><sphereGeometry args={[.66, 64, 48]} /><shaderMaterial vertexShader={vertex} fragmentShader={sunShader} uniforms={uniforms} /></mesh>
    <mesh scale={1.12}><sphereGeometry args={[.66, 48, 32]} /><meshBasicMaterial color="#ff7b1f" transparent opacity={.17} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    <mesh scale={1.37}><sphereGeometry args={[.66, 48, 32]} /><meshBasicMaterial color="#ff4e0a" transparent opacity={.06} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
  </group>;
};

const Hole: React.FC<{frame: number; disk?: boolean}> = ({frame, disk = true}) => {
  const uniforms = useMemo(() => ({uTime: {value: 0}}), []);
  uniforms.uTime.value = frame / 30;
  return <group>
    {disk && <mesh rotation={[1.13, 0, 0]}><planeGeometry args={[5.8, 5.8]} /><shaderMaterial vertexShader={vertex} fragmentShader={diskShader} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>}
    <mesh><sphereGeometry args={[.77, 64, 48]} /><meshBasicMaterial color="#010208" /></mesh>
    <mesh position={[0, 0, .03]}><torusGeometry args={[.79, .012, 8, 120]} /><meshBasicMaterial color="#ffb46c" transparent opacity={.8} /></mesh>
    <mesh position={[0, 0, -.05]}><torusGeometry args={[.84, .035, 8, 120]} /><meshBasicMaterial color="#ff591c" transparent opacity={.18} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
  </group>;
};

const Debris: React.FC<{frame: number; amount?: number}> = ({frame, amount = 1}) => {
  const positions = new Float32Array(1100 * 3);
  for (let i = 0; i < 1100; i++) {
    const t = (i / 1100 + frame * .00065) % 1;
    const a = 2.2 + t * 7.7;
    const r = 2.8 - t * 1.65;
    const jitter = (random(i + 400) - .5) * (.12 + .34 * t);
    positions[i * 3] = Math.cos(a) * (r + jitter);
    positions[i * 3 + 1] = Math.sin(a) * (r + jitter) * .46;
    positions[i * 3 + 2] = .2 + Math.sin(a) * r * .25;
  }
  return <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry><pointsMaterial size={.055} color="#ffad61" transparent opacity={amount} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

const Arrow: React.FC<{length: number; color: string}> = ({length, color}) => <group rotation={[0, 0, -Math.PI / 2]}>
  <mesh position={[0, length / 2, 0]}><cylinderGeometry args={[.025, .025, length, 12]} /><meshBasicMaterial color={color} /></mesh>
  <mesh position={[0, length, 0]}><coneGeometry args={[.095, .23, 16]} /><meshBasicMaterial color={color} /></mesh>
</group>;

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const shot = f < 122 ? 0 : f < 277 ? 1 : f < 400 ? 2 : f < 560 ? 3 : f < 680 ? 4 : 5;
  const local = f - [0, 122, 277, 400, 560, 680][shot];
  return <>
    <ambientLight intensity={.7} />
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry><pointsMaterial color="#c7daff" size={.045} sizeAttenuation transparent opacity={.85} /></points>
    {shot === 0 && <group scale={lerp(local, 0, 122, .88, 1.08)} rotation={[0, 0, -.18]}>
      <group position={[.55, .4, 0]}><Hole frame={f} /></group>
      <group position={[-1.48 + local * .003, 1.65 - local * .002, .5]} scale={.66}><Sun frame={f} /></group>
      <Debris frame={f} amount={.35} />
    </group>}
    {shot === 1 && <group scale={1.05}>
      <group position={[2.08, .35, 0]} scale={.53}><Hole frame={f} /></group>
      <group position={[-.68 + local * .0018, .45, .5]}><Sun frame={f} scale={[1 + local * .0012, 1 - local * .0004, 1]} /></group>
      <group position={[-1.93, -.58, .7]}><Arrow length={.65} color="#79c9ff" /></group>
      <group position={[-.05, -.58, .7]}><Arrow length={1.18} color="#ffb56b" /></group>
    </group>}
    {shot === 2 && <group rotation={[0, 0, -.35]} scale={lerp(local, 0, 123, .83, 1.02)}>
      <group position={[1.45, -.2, 0]} scale={.78}><Hole frame={f} /></group>
      <group position={[-.65, .85, .5]} rotation={[0, 0, -.25]}><Sun frame={f} scale={[lerp(local, 0, 123, 1.15, 2.7), lerp(local, 0, 123, .85, .35), 1]} /></group>
      <group position={[1.3, -.15, .1]}><Debris frame={f} amount={lerp(local, 0, 80, .2, 1)} /></group>
    </group>}
    {shot === 3 && <group scale={lerp(local, 0, 160, .84, 1.27)} rotation={[0, 0, lerp(local, 0, 160, -.25, .1)]} position={[0, .35, 0]}><Hole frame={f} /><Debris frame={f} /></group>}
    {shot === 4 && <group scale={lerp(local, 0, 120, 1.35, 2.05)} position={[0, .45, 0]}><Hole frame={f} /><Debris frame={f} amount={.4} /></group>}
    {shot === 5 && <group scale={lerp(local, 0, 220, 1.15, .72)} rotation={[0, 0, lerp(local, 0, 220, .12, -.18)]} position={[0, .45, 0]}><Hole frame={f} /><Debris frame={f} /></group>}
  </>;
};

const captions = [
  [8, 53, "THIS STAR IS ABOUT TO BE"], [53, 116, "TORN APART BY A BLACK HOLE."],
  [130, 168, "AS IT DRIFTS CLOSER,"], [168, 210, "GRAVITY PULLS HARDER"], [210, 245, "ON ITS NEAR SIDE"], [245, 275, "THAN ITS FAR SIDE."],
  [285, 327, "THE STAR STRETCHES"], [327, 356, "UNTIL IT BREAKS"], [356, 397, "INTO A LONG STREAM OF GAS."],
  [408, 445, "SOME OF THE DEBRIS"], [445, 485, "SWINGS AROUND THE BLACK HOLE,"], [485, 530, "HEATING UP INTO"], [530, 558, "A BRILLIANT DISK."],
  [568, 610, "CROSS THE EVENT HORIZON,"], [610, 675, "AND NOT EVEN LIGHT CAN ESCAPE."],
  [688, 737, "THIS IS A TIDAL DISRUPTION EVENT:"], [737, 800, "A STAR, UNMADE BY GRAVITY."],
] as const;
const audio = [
  {at: 8, file: "01.mp3"}, {at: 130, file: "02.mp3"}, {at: 285, file: "03.mp3"},
  {at: 408, file: "04.mp3"}, {at: 568, file: "05.mp3"}, {at: 688, file: "06.mp3"},
];
const labels = [
  {from: 0, to: 122, eyebrow: "A COSMIC ENCOUNTER", title: "THE STAR\nTHAT GOT\nTOO CLOSE"},
  {from: 122, to: 277, eyebrow: "01 / THE TIDAL FORCE", title: "GRAVITY IS\nSTRONGER\nUP CLOSE"},
  {from: 277, to: 400, eyebrow: "02 / DISRUPTION", title: "PULLED\nAPART"},
  {from: 400, to: 560, eyebrow: "03 / THE DEBRIS", title: "A BLAZING\nDISK FORMS"},
  {from: 560, to: 680, eyebrow: "04 / THE BOUNDARY", title: "THE POINT OF\nNO RETURN"},
  {from: 680, to: 900, eyebrow: "THE UNIVERSE, EXPLAINED", title: "A STAR\nUNMADE"},
];

export const BlackHole: React.FC = () => {
  const frame = useCurrentFrame();
  const label = labels.find((item) => frame >= item.from && frame < item.to) ?? labels[0];
  const caption = captions.find(([start, end]) => frame >= start && frame < end);
  const titleOpacity = lerp(frame - label.from, 0, 10, 0, 1);
  const ending = lerp(frame, 875, 899, 1, 0);
  return <AbsoluteFill style={{background: "#02040c", color: "#fff", fontFamily: "Arial, sans-serif", overflow: "hidden"}}>
    <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 45%, #231124 0%, #09101e 38%, #02040b 80%)"}} />
    <ThreeCanvas width={1080} height={1920} camera={{position: [0, 0, 11], fov: 42, near: .1, far: 100}} gl={{antialias: true, alpha: true}} style={{position: "absolute", inset: 0}}><Scene /></ThreeCanvas>
    <AbsoluteFill style={{background: "linear-gradient(180deg,rgba(2,4,12,.82) 0%,rgba(2,4,12,.22) 26%,transparent 44%,rgba(2,4,12,.16) 62%,rgba(2,4,12,.92) 100%)"}} />
    <AbsoluteFill style={{padding: "90px 76px 126px", opacity: ending}}>
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 22, fontWeight: 700, letterSpacing: 4, color: "#d5d9e4"}}><span>HOW IT ACTUALLY WORKS</span><span style={{color: "#f9a266"}}>✦</span></div>
      <div style={{marginTop: 110, opacity: titleOpacity, transform: `translateY(${(1 - titleOpacity) * 20}px)`}}>
        <div style={{fontSize: 23, fontWeight: 800, letterSpacing: 5, color: "#ffaf72", marginBottom: 22}}>{label.eyebrow}</div>
        <div style={{whiteSpace: "pre-line", fontSize: 86, fontWeight: 900, lineHeight: .96, letterSpacing: -3, textShadow: "0 4px 32px #000"}}>{label.title}</div>
      </div>
      {frame >= 155 && frame < 255 && <div style={{position: "absolute", top: 1240, left: 76, right: 76, display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 800, letterSpacing: 2}}><span style={{color: "#92d7ff"}}>WEAKER PULL</span><span style={{color: "#ffbe81"}}>STRONGER PULL</span></div>}
      {frame >= 560 && frame < 680 && <div style={{position: "absolute", top: 1225, width: "100%", left: 0, textAlign: "center", fontSize: 25, fontWeight: 800, letterSpacing: 4, color: "#ffbd91"}}>EVENT HORIZON</div>}
      <div style={{position: "absolute", left: 85, right: 85, bottom: 195, textAlign: "center", fontSize: 49, lineHeight: 1.13, fontWeight: 900, letterSpacing: -.5, textShadow: "0 3px 0 #000, 0 0 22px #000"}}>{caption?.[2]}</div>
      <div style={{position: "absolute", left: 76, right: 76, bottom: 103, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19, fontWeight: 700, letterSpacing: 3, color: "#afb5c3"}}><span>ARTIST'S IMPRESSION</span><span>✦ &nbsp; {String(Math.min(5, Math.floor(frame / 180) + 1)).padStart(2, "0")} / 05</span></div>
      <div style={{position: "absolute", left: 76, right: 76, bottom: 82, height: 3, background: "#4b4a52"}}><div style={{height: "100%", width: `${frame / 899 * 100}%`, background: "#ff9c5c"}} /></div>
    </AbsoluteFill>
    {audio.map(({at, file}) => <Sequence key={file} from={at}><Audio src={staticFile(`blackhole/${file}`)} volume={1} /></Sequence>)}
    <Audio src={staticFile("bed.wav")} volume={(f) => .075 * interpolate(f, [0, 30, 840, 899], [0, 1, 1, 0], clamp)} />
    {[122, 277, 400, 560, 680].map((at) => <Sequence key={at} from={at}><Audio src={staticFile("whoosh.wav")} volume={.12} /></Sequence>)}
  </AbsoluteFill>;
};
