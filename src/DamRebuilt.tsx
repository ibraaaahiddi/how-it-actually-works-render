import React, {useLayoutEffect, useMemo} from "react";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const tween = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);
const rand = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const segments = [
  {at: 8, duration: 237, phrases: ["If you pile stones", "across a river,", "water slips straight through.", "So how do you build a wall", "that can hold an entire lake?"]},
  {at: 255, duration: 199, phrases: ["First, seal the gaps", "and build a barrier.", "As water collects,", "a reservoir rises", "behind the dam."]},
  {at: 466, duration: 165, phrases: ["But water pushes harder", "the deeper you go.", "That's why a gravity dam", "is much thicker at its base."]},
  {at: 645, duration: 167, phrases: ["And if the lake", "gets too high?", "A spillway carries extra water", "safely past the dam."]},
  {at: 826, duration: 195, phrases: ["Now put a pipe", "through the dam.", "Open the gate and water", "rushes down the penstock", "toward a turbine."]},
  {at: 1034, duration: 236, phrases: ["The moving water", "spins the turbine,", "which turns a generator.", "Inside, magnets move", "past coils to produce", "electricity."]},
  {at: 1285, duration: 154, phrases: ["Transformers raise", "the voltage,", "and power lines carry", "the electricity to homes."]},
  {at: 1453, duration: 187, phrases: ["One structure stores water", "and turns its movement", "into electricity.", "That's how a", "hydroelectric dam works."]},
];

const waterVertex = `varying vec2 vUv; uniform float uTime;
void main(){vUv=uv; vec3 p=position; p.z += sin(position.x*2.3+uTime)*.025+sin(position.y*3.0-uTime*1.4)*.018; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const waterFragment = `varying vec2 vUv; uniform float uTime;
void main(){float w=sin(vUv.x*48.+sin(vUv.y*30.+uTime)*1.3+uTime*.5)*.5+.5;
float sparkle=pow(max(0.,sin(vUv.x*82.+uTime)*sin(vUv.y*60.-uTime*.8)),18.);
vec3 c=mix(vec3(.055,.39,.52),vec3(.18,.7,.75),w*.32)+vec3(.38,.43,.4)*sparkle*.42;
gl_FragColor=vec4(c,.94);}`;

const WaterSurface: React.FC<{frame: number; width: number; depth: number; x?: number; y: number; z: number}> = ({frame, width, depth, x = 0, y, z}) => {
  const uniforms = useMemo(() => ({uTime: {value: 0}}), []); uniforms.uTime.value = frame / 30;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}><planeGeometry args={[width, depth, 40, 40]} /><shaderMaterial vertexShader={waterVertex} fragmentShader={waterFragment} uniforms={uniforms} transparent side={THREE.DoubleSide} /></mesh>;
};
const Box: React.FC<{position: [number, number, number]; size: [number, number, number]; color: string; opacity?: number; metal?: number; rotation?: [number, number, number]}> = ({position, size, color, opacity = 1, metal = 0, rotation = [0, 0, 0]}) => <mesh position={position} rotation={rotation}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={.78} metalness={metal} transparent={opacity < 1} opacity={opacity} /></mesh>;

const DamWall: React.FC<{cutaway: boolean}> = ({cutaway}) => {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    // The cross-section is vertical on the water side and wider at its base.
    shape.moveTo(.62, 0); shape.lineTo(.62, 3.35); shape.lineTo(-.28, 3.35); shape.lineTo(-1.75, 0); shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {depth: 7, bevelEnabled: false});
  }, []);
  return <group>
    <mesh geometry={geometry} rotation={[0, Math.PI / 2, 0]} position={[-3.5, .12, 0]}><meshStandardMaterial color="#c2c0ad" roughness={.93} transparent={cutaway} opacity={cutaway ? .46 : 1} depthWrite={!cutaway} /></mesh>
    <Box position={[0, 3.55, -.15]} size={[7.3, .18, 1.08]} color="#a3a69e" />
    <Box position={[0, 3.67, -.14]} size={[7.2, .07, .66]} color="#5a6260" />
    {Array.from({length: 13}, (_, i) => <group key={i}>
      <Box position={[-3.4 + i * .56, 3.83, -.57]} size={[.035, .34, .035]} color="#434e4e" metal={.4} />
      <Box position={[-3.4 + i * .56, 3.83, .28]} size={[.035, .34, .035]} color="#434e4e" metal={.4} />
    </group>)}
    <Box position={[0, 4.0, -.57]} size={[7, .035, .035]} color="#434e4e" metal={.4} />
    <Box position={[0, 4.0, .28]} size={[7, .035, .035]} color="#434e4e" metal={.4} />
    {!cutaway && Array.from({length: 8}, (_, i) => <Box key={i} position={[-3.05 + i * .87, 1.75, 1.09]} size={[.025, 3.53, .035]} rotation={[-.4, 0, 0]} color="#9e9e92" />)}
  </group>;
};

const Tree: React.FC<{x: number; z: number; s: number; color: string}> = ({x, z, s, color}) => <group position={[x, .4, z]} scale={s}>
  <mesh position={[0, .35, 0]}><cylinderGeometry args={[.065, .11, .7, 7]} /><meshStandardMaterial color="#72543b" /></mesh>
  <mesh position={[0, .82, 0]}><coneGeometry args={[.44, 1.05, 7]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
  <mesh position={[0, 1.25, 0]}><coneGeometry args={[.32, .85, 7]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
</group>;
const House: React.FC<{x: number; z: number; lit: boolean; color: string}> = ({x, z, lit, color}) => <group position={[x, .41, z]}>
  <Box position={[0, .28, 0]} size={[.68, .56, .63]} color={color} />
  <mesh position={[0, .72, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[.56, .40, 4]} /><meshStandardMaterial color="#a8513e" /></mesh>
  <mesh position={[0, .33, .323]}><planeGeometry args={[.19, .22]} /><meshBasicMaterial color={lit ? "#ffe992" : "#456b78"} /></mesh>
</group>;

const DamSpillway: React.FC<{frame: number}> = ({frame}) => <group>
  <mesh position={[2.15, 1.83, 1.09]} rotation={[-.41, 0, 0]}><planeGeometry args={[1.12, 3.55]} /><meshStandardMaterial color="#35bdc9" transparent opacity={.92} roughness={.2} side={THREE.DoubleSide} /></mesh>
  {Array.from({length: 15}, (_, i) => {
    const t = (rand(i + 19) + frame * .013) % 1;
    return <mesh key={i} position={[1.7 + rand(i + 30) * .9, 3.32 - t * 3.05, .39 + t * 1.32]} rotation={[-.41, 0, 0]}><boxGeometry args={[.035, .27, .025]} /><meshBasicMaterial color="#dcffff" transparent opacity={.85} /></mesh>;
  })}
  <Box position={[1.54, 1.85, 1.12]} size={[.13, 3.8, .17]} rotation={[-.41, 0, 0]} color="#ddd9c5" />
  <Box position={[2.76, 1.85, 1.12]} size={[.13, 3.8, .17]} rotation={[-.41, 0, 0]} color="#ddd9c5" />
</group>;

const Penstock: React.FC<{frame: number; active: boolean}> = ({frame, active}) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, 1.1, -2), new THREE.Vector3(-1.45, .9, -.3),
    new THREE.Vector3(-1.45, .6, 1.6), new THREE.Vector3(-1.1, .72, 2.9), new THREE.Vector3(-.68, 1.05, 3.0),
  ]), []);
  return <group>
    <mesh><tubeGeometry args={[curve, 80, .30, 18, false]} /><meshStandardMaterial color="#859aa0" roughness={.3} metalness={.6} transparent opacity={.45} depthWrite={false} /></mesh>
    <mesh><tubeGeometry args={[curve, 80, .205, 16, false]} /><meshBasicMaterial color="#3dd7ed" transparent opacity={.72} /></mesh>
    {active && Array.from({length: 14}, (_, i) => {
      const pt = curve.getPoint((i / 14 + frame * .006) % 1);
      return <mesh key={i} position={pt}><sphereGeometry args={[.085, 10, 8]} /><meshBasicMaterial color="#e4ffff" /></mesh>;
    })}
    <mesh position={[-1.45, 1.1, -2]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.34, .055, 8, 24]} /><meshStandardMaterial color="#ccd5cb" metalness={.6} roughness={.3} /></mesh>
  </group>;
};

const Powerhouse: React.FC<{frame: number; active: boolean; close: boolean}> = ({frame, active, close}) => {
  const angle = active ? frame * .055 : 0;
  return <group>
    <Box position={[.70, .30, 3.08]} size={[4.0, .26, 2.0]} color="#aaa99a" />
    {!close && <>
      <Box position={[.7, 1.15, 2.27]} size={[3.8, 1.8, .14]} color="#d9d4bf" opacity={.9} />
      <Box position={[.7, 2.09, 3.05]} size={[4.0, .13, 1.9]} color="#999d92" opacity={.85} />
    </>}
    {/* An exposed wheel and shaft make the energy conversion legible. */}
    <group position={[-.15, 1.08, 3.2]} rotation={[0, Math.PI / 2, 0]}><group rotation={[0, 0, angle]}>
      <mesh><torusGeometry args={[.72, .075, 12, 48]} /><meshStandardMaterial color="#646f70" metalness={.7} roughness={.3} /></mesh>
      {Array.from({length: 10}, (_, i) => <group key={i} rotation={[0, 0, i * Math.PI / 5]}>
        <Box position={[.39, 0, 0]} size={[.55, .115, .22]} rotation={[0, 0, .25]} color="#bed0cb" metal={.5} />
      </group>)}
      <mesh><sphereGeometry args={[.22, 20, 14]} /><meshStandardMaterial color="#a27740" metalness={.7} roughness={.3} /></mesh>
    </group></group>
    <mesh position={[.70, 1.08, 3.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.09, .09, 1.55, 16]} /><meshStandardMaterial color="#818b86" metalness={.8} roughness={.3} /></mesh>
    <group position={[1.60, 1.08, 3.2]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.54, .54, 1.15, 32]} /><meshStandardMaterial color="#58686b" metalness={.6} roughness={.38} transparent opacity={close ? .22 : .85} /></mesh>
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[-.48 + i * .19, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[.48, .045, 8, 32]} /><meshStandardMaterial color="#ce7a39" metalness={.7} roughness={.3} /></mesh>)}
      <group rotation={[angle, 0, 0]}>{[0, 1, 2, 3].map((i) => <Box key={i} position={[0, Math.cos(i * Math.PI / 2) * .28, Math.sin(i * Math.PI / 2) * .28]} size={[.8, .14, .14]} color={i % 2 ? "#e15c40" : "#8ab5d0"} />)}</group>
    </group>
  </group>;
};

const Pylon: React.FC<{x: number; z: number}> = ({x, z}) => <group position={[x, .4, z]}>
  <Box position={[0, 1.15, 0]} size={[.10, 2.3, .10]} color="#5a6160" metal={.5} />
  <Box position={[0, 2.0, 0]} size={[1.1, .07, .08]} color="#5a6160" metal={.5} />
  <Box position={[0, 1.65, 0]} size={[.8, .07, .08]} color="#5a6160" metal={.5} />
</group>;
const Transformer: React.FC = () => <group position={[2.45, .42, 3.75]}>
  <Box position={[0, .42, 0]} size={[.70, .84, .52]} color="#738489" metal={.5} />
  {[-.24, 0, .24].map((x, i) => <group key={i} position={[x, .95, 0]}>
    <mesh><cylinderGeometry args={[.045, .065, .25, 10]} /><meshStandardMaterial color="#e9e3cf" /></mesh>
    <mesh position={[0, .14, 0]}><sphereGeometry args={[.06, 10, 8]} /><meshStandardMaterial color="#c48a45" metalness={.6} /></mesh>
  </group>)}
</group>;
const Wires: React.FC = () => {
  const curves = useMemo(() => [-.38, 0, .38].map((dx) => new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.7 + dx, 2.4, 2.0), new THREE.Vector3(3.15 + dx, 2.25, 3.05), new THREE.Vector3(3.6 + dx, 2.4, 4.0), new THREE.Vector3(4.05 + dx, 2.24, 5.1),
  ])), []);
  const feed = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.0, 1.1, 3.2), new THREE.Vector3(2.35, 1.3, 3.4),
    new THREE.Vector3(2.45, 1.5, 3.75), new THREE.Vector3(2.7, 2.4, 2.0),
  ]), []);
  return <><mesh><tubeGeometry args={[feed, 36, .018, 5, false]} /><meshBasicMaterial color="#39484b" /></mesh>{curves.map((c, i) => <mesh key={i}><tubeGeometry args={[c, 30, .012, 5, false]} /><meshBasicMaterial color="#39484b" /></mesh>)}</>;
};

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame(); const {camera} = useThree();
  const shot = frame < 248 ? 0 : frame < 459 ? 1 : frame < 638 ? 2 : frame < 819 ? 3 : frame < 1028 ? 4 : frame < 1279 ? 5 : frame < 1447 ? 6 : 7;
  const starts = [0, 248, 459, 638, 819, 1028, 1279, 1447];
  const ends = [248, 459, 638, 819, 1028, 1279, 1447, 1660];
  const positions: [number, number, number][] = [[16,14,21],[16,15,22],[-18,7,2],[16,14,19],[12,9,14],[8,5.8,11],[16,13,19],[16,14,21]];
  const targets: [number, number, number][] = [[0,.5,0],[0,1,0],[0,1.3,0],[0,1,0],[-.3,1,1],[.7,1.1,2.8],[1.2,.7,2.3],[0,.8,0]];
  useLayoutEffect(() => {
    const u = tween(frame, starts[shot], ends[shot], 0, 1);
    const p = positions[shot], t = targets[shot];
    const dolly = 1 - u * .08;
    camera.position.set(t[0] + (p[0] - t[0]) * dolly, t[1] + (p[1] - t[1]) * dolly, t[2] + (p[2] - t[2]) * dolly);
    camera.lookAt(t[0], t[1], t[2]); camera.updateProjectionMatrix();
  }, [camera, frame, shot]);
  return null;
};

const Landscape: React.FC = () => {
  const f = useCurrentFrame(); const hasDam = f >= 248; const cutaway = f >= 819 && f < 1279;
  const reservoir = hasDam ? tween(f, 300, 440, .35, 2.62) : .22;
  const showWaterworks = f >= 819;
  const trees = Array.from({length: 54}, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return {x: side * (3.35 + rand(i * 4 + 1) * 1.45), z: -5.4 + rand(i * 4 + 2) * 10.7, s: .42 + rand(i * 4 + 3) * .38, color: i % 3 === 0 ? "#4b7956" : i % 3 === 1 ? "#426e50" : "#6a8c59"};
  }).filter((t) => !(t.x > 0 && t.z > 1.7));
  return <>
    <CameraRig /><ambientLight intensity={1.0} /><hemisphereLight args={["#effaff", "#696751", 1.5]} /><directionalLight position={[-10, 18, 12]} intensity={2.3} color="#fff2d4" /><directionalLight position={[12, 8, -10]} intensity={.9} color="#c4e8ff" />
    <Box position={[0, -.45, 0]} size={[10.4, .95, 12.6]} color="#80684f" />
    <Box position={[0, .05, 0]} size={[10.4, .14, 12.6]} color="#a6a27a" />
    <Box position={[-4.0, .25, 0]} size={[2.4, .42, 12.5]} color="#7f9865" />
    <Box position={[4.0, .25, 0]} size={[2.4, .42, 12.5]} color="#839a68" />
    {!(f >= 459 && f < 638) && trees.map((t, i) => <Tree key={i} {...t} />)}
    <Box position={[0, reservoir / 2 + .12, -3.18]} size={[5.95, reservoir, 5.95]} color="#18879b" opacity={.8} />
    <WaterSurface frame={f} width={5.95} depth={5.95} y={reservoir + .17} z={-3.18} />
    <Box position={[0, .19, 3.13]} size={[5.95, .16, 5.9]} color="#168da5" />
    <WaterSurface frame={f} width={5.95} depth={5.9} y={.33} z={3.13} />
    {!hasDam && <group>{Array.from({length: 24}, (_, i) => {
      const x = -2.75 + (i % 8) * .78 + (rand(i) - .5) * .16; const y = .32 + Math.floor(i / 8) * .36; const z = (rand(i + 30) - .5) * .3;
      return <mesh key={i} position={[x, y, z]} scale={[.42 + rand(i + 20) * .15, .25 + rand(i + 10) * .1, .35]} rotation={[0, rand(i + 11), 0]}><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 3 === 0 ? "#8f8d79" : "#a8a38f"} roughness={1} /></mesh>;
    })}</group>}
    {!hasDam && Array.from({length: 8}, (_, i) => <mesh key={i} position={[-2.6 + i * .75, .35, .35 + ((f * .028 + i * .16) % 1) * .9]}><boxGeometry args={[.12, .025, .55]} /><meshBasicMaterial color="#d9ffff" /></mesh>)}
    {hasDam && <group scale={[1, tween(f, 248, 320, .01, 1), 1]}><DamWall cutaway={cutaway} /></group>}
    {f >= 638 && <DamSpillway frame={f} />}
    {showWaterworks && <><Penstock frame={f} active={f >= 875} /><Powerhouse frame={f} active={f >= 965} close={f >= 819 && f < 1279} /></>}
    {f >= 1279 && <>
      <Transformer /><Pylon x={2.7} z={2.0} /><Pylon x={3.6} z={4.0} /><Wires />
      <House x={3.35} z={5.1} lit={f >= 1360} color="#ead9b5" /><House x={4.35} z={4.5} lit={f >= 1375} color="#d5d6bb" /><House x={4.55} z={5.6} lit={f >= 1390} color="#e9ceab" />
    </>}
    {f >= 459 && f < 638 && <group position={[-3.7, 0, 0]}>
      {[0,1,2].map((i) => <group key={i} position={[0, 2.55 - i * .85, -1.25]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, .25 + i * .09, 0]}><cylinderGeometry args={[.028, .028, .5 + i * .18, 10]} /><meshBasicMaterial color="#e6fcff" /></mesh>
        <mesh position={[0, .52 + i * .18, 0]}><coneGeometry args={[.12, .23, 12]} /><meshBasicMaterial color="#e6fcff" /></mesh>
      </group>)}
    </group>}
  </>;
};

const Caption: React.FC<{frame: number}> = ({frame}) => {
  const segment = segments.find((s) => frame >= s.at && frame < s.at + s.duration);
  if (!segment) return null;
  const weights = segment.phrases.map((p) => p.length + 6); const total = weights.reduce((a, b) => a + b, 0);
  const t = (frame - segment.at) / segment.duration * total; let sum = 0; let index = 0;
  for (let i = 0; i < weights.length; i++) {if (t >= sum) index = i; sum += weights[i];}
  return <div style={{position: "absolute", left: 60, right: 60, bottom: 196, display: "flex", justifyContent: "center"}}><div style={{padding: "12px 22px", borderRadius: 14, background: "rgba(8,23,30,.75)", textAlign: "center", color: "white", fontSize: 53, fontWeight: 800, lineHeight: 1.1, textShadow: "0 2px 4px #0a1b1f"}}>{segment.phrases[index]}</div></div>;
};

export const DamRebuilt: React.FC = () => {
  const f = useCurrentFrame();
  const label = f < 248 ? "01 / THE PROBLEM" : f < 459 ? "02 / THE RESERVOIR" : f < 638 ? "03 / WATER PRESSURE" : f < 819 ? "04 / THE SPILLWAY" : f < 1028 ? "05 / THE PENSTOCK" : f < 1279 ? "06 / THE GENERATOR" : f < 1447 ? "07 / THE GRID" : "HOW HYDROPOWER WORKS";
  return <AbsoluteFill style={{backgroundColor: "#cbe3e6", fontFamily: "Arial, sans-serif", overflow: "hidden"}}>
    <AbsoluteFill style={{backgroundImage: `linear-gradient(180deg,rgba(8,35,44,.05) 0%,rgba(34,73,73,.06) 45%,rgba(91,132,124,.88) 100%),url(${staticFile("dam-rebuilt/sky.jpg")})`, backgroundPosition: "center", backgroundSize: "cover"}} />
    <ThreeCanvas width={1080} height={1920} camera={{position: [13,11,17], fov: 36, near: .1, far: 150}} gl={{antialias: true, alpha: true}} style={{position: "absolute", inset: 0}}><Landscape /></ThreeCanvas>
    <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(13,42,48,.30), transparent 20%, transparent 65%, rgba(10,26,31,.58))", pointerEvents: "none"}} />
    <div style={{position: "absolute", top: 86, left: 70, right: 70, display: "flex", justifyContent: "space-between", color: "#fff", fontSize: 22, fontWeight: 700, letterSpacing: 3, textShadow: "0 2px 8px #263f41"}}><span>HOW IT ACTUALLY WORKS</span><span>✦</span></div>
    <div style={{position: "absolute", top: 153, left: 70, color: "white", background: "rgba(12,54,60,.72)", padding: "12px 20px", borderRadius: 7, fontSize: 23, fontWeight: 800, letterSpacing: 3}}>{label}</div>
    <Caption frame={f} />
    <div style={{position: "absolute", bottom: 105, left: 70, color: "#f3f5e9", fontSize: 19, fontWeight: 700, letterSpacing: 3, textShadow: "0 2px 5px #102e33"}}>SIMPLIFIED MODEL · NOT TO SCALE</div>
    <div style={{position: "absolute", bottom: 78, left: 70, right: 70, height: 3, background: "rgba(255,255,255,.32)"}}><div style={{height: "100%", width: `${100 * f / 1659}%`, background: "#fff0ae"}} /></div>
    {segments.map((s, i) => <Sequence key={s.at} from={s.at}><Audio src={staticFile(`dam-rebuilt/narration-${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>)}
    <Audio src={staticFile("bed.wav")} volume={(v) => .04 * interpolate(v, [0, 30, 1600, 1659], [0, 1, 1, 0], clamp)} />
    <Audio src={staticFile("water.wav")} loop volume={.035} />
    {[248, 459, 638, 819, 1028, 1279, 1447].map((at) => <Sequence key={at} from={at}><Audio src={staticFile("whoosh.wav")} volume={.075} /></Sequence>)}
  </AbsoluteFill>;
};
