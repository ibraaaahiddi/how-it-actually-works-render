import React, {useMemo} from "react";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";

// All motion derives from the current frame, so independently rendered chunks match.
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const range = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);
const rand = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const starPositions = (() => {
  const p = new Float32Array(2200 * 3);
  for (let i = 0; i < 2200; i++) {
    p[i * 3] = (rand(i * 3) - .5) * 40;
    p[i * 3 + 1] = (rand(i * 3 + 1) - .5) * 40;
    p[i * 3 + 2] = -8 - rand(i * 3 + 2) * 25;
  }
  return p;
})();

const vertex = `varying vec2 vUv; varying vec3 vPoint; varying vec3 vNormal;
void main(){vUv=uv; vPoint=position; vNormal=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const noise = `
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float x=0.;float a=.5;for(int i=0;i<5;i++){x+=a*noise3(p);p=p*2.03+vec3(13.1,5.7,9.2);a*=.5;}return x;}`;
const sunFragment = `
varying vec3 vPoint; varying vec3 vNormal; uniform float uTime; ${noise}
void main(){vec3 q=normalize(vPoint);float gran=fbm(q*8.+vec3(0.,uTime*.045,uTime*.015));
 float flow=fbm(q*3.5+vec3(uTime*.02,-uTime*.025,0.));float fac=clamp((gran-.3)*1.4+flow*.35,0.,1.);
 vec3 c=mix(vec3(.56,.055,.004),vec3(1.,.58,.15),smoothstep(.2,.62,fac));
 c=mix(c,vec3(1.,.91,.63),smoothstep(.57,.85,fac)*.8); float rim=pow(1.-abs(vNormal.z),2.6);
 c+=vec3(1.,.25,.025)*rim*.22;gl_FragColor=vec4(c,1.);}`;
const diskFragment = `
varying vec2 vUv; uniform float uTime; uniform float uOpacity; ${noise}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);
 float shear=a+2.5*log(max(r,.05));vec3 q=vec3(cos(shear)*4.,sin(shear)*4.,r*18.-uTime*.09);
 float cloud=fbm(q);float fil=fbm(q*2.1+vec3(7.,3.,0.));
 float radial=.5+.5*sin(r*105.+cloud*14.-a*2.); float structure=clamp(cloud*.85+fil*.45+radial*.15,0.,1.);
 float edge=smoothstep(.27,.38,r)*(1.-smoothstep(.72,1.,r));
 float hot=pow(1.-smoothstep(.32,.80,r),1.7);float boost=.70+.3*sin(a+.8);
 vec3 c=mix(vec3(.12,.012,.006),vec3(.9,.20,.025),structure)*boost;
 c+=vec3(1.,.53,.2)*hot*(.8+structure*1.5);c+=vec3(.38,.53,.75)*pow(hot,4.)*.55;
 gl_FragColor=vec4(c,edge*clamp(structure*1.3,.2,.88)*uOpacity);}`;

const Star: React.FC<{frame: number; stretch?: number; opacity?: number}> = ({frame, stretch = 0, opacity = 1}) => {
  const uniforms = useMemo(() => ({uTime: {value: 0}}), []); uniforms.uTime.value = frame / 30;
  return <group scale={[1 + stretch * 1.7, 1 - stretch * .48, 1 - stretch * .3]}>
    <mesh><sphereGeometry args={[.72, 72, 48]} /><shaderMaterial vertexShader={vertex} fragmentShader={sunFragment} uniforms={uniforms} transparent opacity={opacity} /></mesh>
    <mesh scale={1.08}><sphereGeometry args={[.72, 48, 32]} /><meshBasicMaterial color="#ff8c33" transparent opacity={opacity * .12} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    <mesh scale={1.23}><sphereGeometry args={[.72, 48, 32]} /><meshBasicMaterial color="#e65812" transparent opacity={opacity * .055} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
  </group>;
};

const BlackHoleObject: React.FC<{frame: number; disk?: number}> = ({frame, disk = 0}) => {
  const uniforms = useMemo(() => ({uTime: {value: 0}, uOpacity: {value: 0}}), []); uniforms.uTime.value = frame / 30; uniforms.uOpacity.value = disk;
  return <group>
    {disk > 0 && <group rotation={[1.09, 0, -.08]}>
      <mesh><planeGeometry args={[7.2, 7.2]} /><shaderMaterial vertexShader={vertex} fragmentShader={diskFragment} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} opacity={disk} /></mesh>

    </group>}
    <mesh><sphereGeometry args={[.68, 72, 48]} /><meshBasicMaterial color="#010208" /></mesh>
    {disk > 0 && <mesh position={[0, 0, .045]}><torusGeometry args={[.695, .012, 8, 128]} /><meshBasicMaterial color="#f6c59b" transparent opacity={.65 * disk} /></mesh>}
  </group>;
};

// Particle trails are 3D, not a baked video: each particle has a stable seed and frame-driven orbit.
const Gas: React.FC<{frame: number; phase: "stretch" | "orbit" | "escape"; opacity?: number}> = ({frame, phase, opacity = 1}) => {
  const p = new Float32Array(4500 * 3); const c = new Float32Array(4500 * 3);
  for (let i = 0; i < 4500; i++) {
    const t = (i / 4500 + frame * .00030) % 1;
    const jitter = (rand(i + 1700) - .5) * (.12 + .25 * t);
    const h = (rand(i + 3200) - .5) * (.13 + .24 * t);
    if (phase === "stretch") {
      const x = -2.9 + t * 4.2;
      p[i * 3] = x; p[i * 3 + 1] = .25 + .43 * Math.sin(t * 3.4) + jitter; p[i * 3 + 2] = h + t * .35;
    } else if (phase === "escape") {
      if (i % 2 === 0) {
        p[i * 3] = -1.3 - t * 3.3; p[i * 3 + 1] = .1 + t * 1.3 + jitter; p[i * 3 + 2] = h;
      } else {
        const a = 2.6 + t * 4.8; const r = 2.5 - t * 1.15;
        p[i * 3] = Math.cos(a) * (r + jitter); p[i * 3 + 1] = Math.sin(a) * r * .49; p[i * 3 + 2] = Math.sin(a) * r * .45 + h;
      }
    } else {
      const a = 2.6 + t * 11.; const r = 2.9 - t * 1.9;
      p[i * 3] = Math.cos(a) * (r + jitter); p[i * 3 + 1] = Math.sin(a) * r * .41 + h; p[i * 3 + 2] = Math.sin(a) * r * .62;
    }
    const glow = .6 + rand(i + 800) * .4; c[i * 3] = glow; c[i * 3 + 1] = glow * (.30 + t * .38); c[i * 3 + 2] = glow * (.08 + t * .22);
  }
  return <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[p, 3]} /><bufferAttribute attach="attributes-color" args={[c, 3]} /></bufferGeometry><pointsMaterial vertexColors size={.036} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};


// Fine curved filaments make the star's gas visibly peel away and follow the encounter.
const Filaments: React.FC<{frame: number; variant: "tear" | "return"}> = ({frame, variant}) => {
  const strength = variant === "tear" ? range(frame, 435, 510, 0, 1) : 1;
  return <group>{Array.from({length: 10}, (_, i) => {
    const wobble = (i - 4.5) * .055;
    const pulse = Math.sin(frame * .025 + i) * .025;
    const pts = variant === "tear" ? [
      new THREE.Vector3(-.65, .42 + wobble, .45),
      new THREE.Vector3(.05, .40 + wobble * 1.8 + pulse, .36),
      new THREE.Vector3(.8, .12 + wobble * 1.5, .24),
      new THREE.Vector3(1.35, -.16 + wobble, .12),
    ] : [
      new THREE.Vector3(-2.4, .68 + wobble, .25),
      new THREE.Vector3(-1.25, .95 + wobble, .5),
      new THREE.Vector3(.25, .65 + wobble * 2, .8),
      new THREE.Vector3(1.2, .05 + wobble, .4),
      new THREE.Vector3(.2, -.5 + wobble, .2),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return <mesh key={i}><tubeGeometry args={[curve, 60, .009 + (i % 3) * .003, 5, false]} /><meshBasicMaterial color={i % 3 === 0 ? "#fff1ca" : "#ff9a43"} transparent opacity={strength * (variant === "return" ? .16 : .24)} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>;
  })}</group>;
};

const Arrow: React.FC<{length: number; color: string}> = ({length, color}) => <group rotation={[0, 0, -Math.PI / 2]}>
  <mesh position={[0, length / 2, 0]}><cylinderGeometry args={[.018, .018, length, 12]} /><meshBasicMaterial color={color} transparent opacity={.9} /></mesh>
  <mesh position={[0, length, 0]}><coneGeometry args={[.07, .18, 16]} /><meshBasicMaterial color={color} /></mesh>
</group>;

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const shot = f < 145 ? 0 : f < 400 ? 1 : f < 575 ? 2 : f < 780 ? 3 : f < 950 ? 4 : 5;
  const local = f - [0, 145, 400, 575, 780, 950][shot];
  return <>
    <ambientLight intensity={.4} />
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[starPositions, 3]} /></bufferGeometry><pointsMaterial color="#bad7ff" size={.032} sizeAttenuation transparent opacity={.65} /></points>
    {shot === 0 && <group scale={range(local, 0, 145, .85, 1.05)} rotation={[.04, range(local, 0, 145, -.15, .14), -.18]}>
      <group position={[1.15, -.05, -.2]} scale={.9}><BlackHoleObject frame={f} disk={.2} /></group>
      <group position={[-1.75 + local * .004, .75 - local * .0015, .55]} scale={.85}><Star frame={f} /></group>
      <group position={[1.15, -.05, -.2]} scale={.85}><Gas frame={f} phase="orbit" opacity={.2} /></group>
    </group>}
    {shot === 1 && <group scale={range(local, 0, 255, .93, 1.13)} rotation={[0, range(local, 0, 255, -.16, .16), 0]}>
      <group position={[2.4, 0, -.6]} scale={.8}><BlackHoleObject frame={f} /></group>
      <group position={[-.75 + local * .0025, .12, .4]}><Star frame={f} stretch={range(local, 110, 255, 0, .28)} /></group>
      {local > 105 && <><group position={[-1.85, -1.03, .5]}><Arrow length={.43} color="#88cffa" /></group><group position={[.12, -1.03, .5]}><Arrow length={1.05} color="#ffb46e" /></group></>}
    </group>}
    {shot === 2 && <group scale={range(local, 0, 175, .72, .85)} rotation={[.04, range(local, 0, 175, -.08, .15), -.15]}>
      <group position={[1.48, -.25, -.45]} scale={.75}><BlackHoleObject frame={f} /></group>
      <group position={[-.85 + local * .002, .5, .5]}><Star frame={f} stretch={range(local, 0, 150, .25, 1)} /></group>
      <Gas frame={f} phase="stretch" opacity={range(local, 0, 80, .12, .95)} /><Filaments frame={f} variant="tear" />
    </group>}
    {shot === 3 && <group scale={range(local, 0, 205, .9, 1.1)} rotation={[.04, range(local, 0, 205, -.3, .25), -.14]}>
      <group position={[.4, -.1, 0]}><BlackHoleObject frame={f} disk={1} /><Gas frame={f} phase="escape" opacity={.95} /><Filaments frame={f} variant="return" /></group>
    </group>}
    {shot === 4 && <group position={[0, .1, 0]} scale={range(local, 0, 170, 1.15, 1.8)} rotation={[0, range(local, 0, 170, -.2, .1), -.1]}><BlackHoleObject frame={f} disk={1} /><Gas frame={f} phase="orbit" opacity={.8} /></group>}
    {shot === 5 && <group position={[0, .1, 0]} scale={range(local, 0, 175, 1.25, .8)} rotation={[0, range(local, 0, 175, .15, -.22), -.18]}><BlackHoleObject frame={f} disk={1} /><Gas frame={f} phase="orbit" opacity={.8} /></group>}
  </>;
};

const segments = [
  {at: 8, duration: 123, file: "v3-01.mp3", phrases: ["A star gets too close", "to a black hole.", "It doesn't just disappear."]},
  {at: 153, duration: 229, file: "v3-02.mp3", phrases: ["A star holds itself together", "with gravity.", "But closer in,", "the black hole pulls harder", "on its near side", "than its far side."]},
  {at: 408, duration: 154, file: "v3-03.mp3", phrases: ["The difference stretches the star,", "until it unravels", "into a long stream of gas."]},
  {at: 583, duration: 186, file: "v3-04.mp3", phrases: ["Some of the gas escapes.", "The rest swings back,", "collides, and heats", "into a brilliant disk."]},
  {at: 788, duration: 149, file: "v3-05.mp3", phrases: ["At the center is", "the event horizon.", "Cross it, and not even", "light can escape."]},
  {at: 958, duration: 150, file: "v3-06.mp3", phrases: ["This is a", "tidal disruption event.", "A star torn apart", "by gravity."]},
];

// The narration is split at sentence boundaries. Phrase times are estimated within each clip.
const Caption: React.FC<{frame: number}> = ({frame}) => {
  const segment = segments.find((s) => frame >= s.at && frame < s.at + s.duration);
  if (!segment) return null;
  const weights = segment.phrases.map((p) => p.length + 6);
  const total = weights.reduce((a, b) => a + b, 0);
  const progress = (frame - segment.at) / segment.duration * total;
  let elapsed = 0; let index = 0;
  for (let i = 0; i < weights.length; i++) { if (progress >= elapsed) index = i; elapsed += weights[i]; }
  return <div style={{position: "absolute", bottom: 205, left: 80, right: 80, textAlign: "center", fontSize: 54, lineHeight: 1.12, fontWeight: 800, color: "white", textShadow: "0 3px 3px #000, 0 0 18px #000, 0 0 38px #000"}}>{segment.phrases[index]}</div>;
};

export const BlackHole: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: "#02040a", color: "white", fontFamily: "Arial, sans-serif", overflow: "hidden"}}>
    <AbsoluteFill style={{backgroundImage: `linear-gradient(rgba(0,2,10,.30),rgba(0,2,10,.62)),url(${staticFile("blackhole/deep-space.jpg")})`, backgroundPosition: "center", backgroundSize: "cover", transform: `scale(${range(f, 0, 1124, 1.06, 1.12)})`}} />
    <ThreeCanvas width={1080} height={1920} camera={{position: [0, 0, 10.5], fov: 42, near: .1, far: 100}} gl={{antialias: true, alpha: true}} style={{position: "absolute", inset: 0}}><Scene /></ThreeCanvas>
    <AbsoluteFill style={{background: "linear-gradient(180deg,rgba(0,3,10,.42) 0%,transparent 24%,transparent 63%,rgba(0,3,10,.82) 100%)", pointerEvents: "none"}} />
    <div style={{position: "absolute", top: 85, left: 70, right: 70, display: "flex", justifyContent: "space-between", color: "#c9d2df", fontSize: 21, letterSpacing: 3, fontWeight: 700}}><span>HOW IT ACTUALLY WORKS</span><span style={{color: "#efaf7f"}}>✦</span></div>
    {f >= 250 && f < 385 && <div style={{position: "absolute", top: 1195, left: 100, right: 100, display: "flex", justifyContent: "space-between", fontSize: 24, letterSpacing: 2, fontWeight: 700, color: "#d7e3ed", textShadow: "0 2px 6px #000"}}><span>WEAKER PULL</span><span>STRONGER PULL</span></div>}
    {f >= 805 && f < 920 && <div style={{position: "absolute", top: 1270, left: 0, right: 0, textAlign: "center", fontSize: 24, fontWeight: 700, letterSpacing: 4, color: "#ffd0a9", textShadow: "0 2px 6px #000"}}>EVENT HORIZON</div>}
    <Caption frame={f} />
    <div style={{position: "absolute", bottom: 105, left: 76, right: 76, fontSize: 18, fontWeight: 700, letterSpacing: 3, color: "#b7bfcb"}}>ARTIST'S IMPRESSION · NOT TO SCALE</div>
    <div style={{position: "absolute", bottom: 78, left: 76, right: 76, height: 3, background: "rgba(255,255,255,.24)"}}><div style={{height: "100%", width: `${100 * f / 1124}%`, background: "#f8b779"}} /></div>
    {segments.map((s) => <Sequence key={s.file} from={s.at}><Audio src={staticFile(`blackhole/${s.file}`)} /></Sequence>)}
    <Audio src={staticFile("bed.wav")} volume={(v) => .065 * interpolate(v, [0, 30, 1060, 1124], [0, 1, 1, 0], clamp)} />
    {[145, 400, 575, 780, 950].map((at) => <Sequence key={at} from={at}><Audio src={staticFile("whoosh.wav")} volume={.09} /></Sequence>)}
  </AbsoluteFill>;
};
