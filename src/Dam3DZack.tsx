import {ThreeCanvas} from "@remotion/three";
import React, {useEffect, useLayoutEffect, useMemo, useState} from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";

/* ------------------------------------------------------------------ */
/*  Zack D. Films style rules                                          */
/*  - vivid flat sky-blue world (no dark studio)                       */
/*  - high-key glossy materials, saturated colors                      */
/*  - white "sticker" outline stroke around solid props                */
/*  - wide-angle close-up camera, slow push-in                         */
/*  - radial speed streaks behind the subject                          */
/*  - big bold white glowing graphics over the 3D                      */
/* ------------------------------------------------------------------ */

const SKY_TOP = "#1E90FF";
const SKY_BOT = "#9FDcFF";

/* Slow push-in on the dam, wide angle like the reference close-ups. */
const PushIn = ({children}: {children: React.ReactNode}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {camera} = useThree();
  const t = frame / fps;

  useLayoutEffect(() => {
    const push = Math.min(t * 0.45, 2.2);
    const sway = Math.sin(t * 0.55) * 0.7;
    camera.position.set(15.5 - push + sway, 9.5 - push * 0.35, 15.5 - push);
    camera.lookAt(0.6, 1.6, 0);
    camera.updateProjectionMatrix();
  }, [camera, t]);

  return <>{children}</>;
};

type MeshEntry = {mesh: THREE.Mesh; outline: THREE.Mesh};

const DamModel = () => {
  const [entries, setEntries] = useState<MeshEntry[]>([]);
  const {advance} = useThree();
  const handle = useMemo(() => delayRender("Loading dam diorama"), []);

  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(
      staticFile("dam3d/dam.glb"),
      (g) => {
        const arr: MeshEntry[] = [];
        g.scene.traverse((o) => {
          if (!(o as THREE.Mesh).isMesh) return;
          const m = o as THREE.Mesh;
          const mat = m.material as THREE.MeshStandardMaterial;
          const isWater = !!(mat && mat.transparent);
          if (mat) {
            mat.side = THREE.DoubleSide;
            if (isWater) {
              /* glossy saturated water */
              mat.color = new THREE.Color("#1E9BFF");
              mat.opacity = 0.82;
              mat.transparent = true;
              mat.depthWrite = false;
              mat.roughness = 0.05;
              mat.metalness = 0.1;
            } else {
              /* chunky satin props */
              mat.roughness = 0.32;
              mat.metalness = 0.04;
              const c = new THREE.Color((mat.color as THREE.Color).getHex());
              c.offsetHSL(0, 0.25, 0.06); /* push saturation + brightness */
              mat.color = c;
            }
            mat.envMapIntensity = 1.2;
          }
          m.castShadow = true;
          m.receiveShadow = true;

          /* white sticker outline: back-side hull, slightly scaled */
          let outline: THREE.Mesh | null = null;
          if (!isWater) {
            outline = new THREE.Mesh(
              m.geometry,
              new THREE.MeshBasicMaterial({color: 0xffffff, side: THREE.BackSide})
            );
            outline.scale.setScalar(1.035);
            outline.castShadow = false;
            outline.receiveShadow = false;
            m.add(outline); /* inherits transform */
            outline.position.set(0, 0, 0);
            outline.rotation.set(0, 0, 0);
            outline.scale.setScalar(1.035);
          }
          arr.push({mesh: m, outline: outline as THREE.Mesh});
        });
        setEntries(arr);
      },
      undefined,
      () => continueRender(handle)
    );
  }, [handle]);

  useEffect(() => {
    if (!entries.length) return;
    advance(performance.now());
    const t = setTimeout(() => {
      advance(performance.now());
      continueRender(handle);
    }, 250);
    return () => clearTimeout(t);
  }, [entries, handle, advance]);

  return (
    <>
      {entries.map((e, i) => (
        <primitive key={i} object={e.mesh} />
      ))}
    </>
  );
};

const SkyWorld = () => {
  /* big soft ground disc fading into the sky via fog */
  return (
    <>
      <fog attach="fog" args={[new THREE.Color("#7ECBFF"), 34, 130]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <circleGeometry args={[90, 64]} />
        <meshStandardMaterial color="#CFE9FF" roughness={0.9} metalness={0} />
      </mesh>
    </>
  );
};

const Rig = () => (
  <>
    {/* high-key: bright sky ambient + strong sun + white rim */}
    <ambientLight intensity={0.95} color="#FFFFFF" />
    <hemisphereLight args={["#CDEBFF", "#EAF7FF", 1.25]} />
    <directionalLight position={[12, 20, 8]} intensity={2.6} color="#FFFFFF" castShadow shadow-mapSize={[2048, 2048]} />
    <directionalLight position={[-14, 10, -16]} intensity={2.0} color="#FFFFFF" />
    <directionalLight position={[0, 6, 18]} intensity={1.1} color="#BFE3FF" />
  </>
);

/* radial speed streaks, like the motion-blur backdrops */
const Streaks = () => {
  const frame = useCurrentFrame();
  const rot = interpolate(frame, [0, 240], [0, 14], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          "repeating-conic-gradient(from 0deg at 50% 46%, rgba(255,255,255,0.5) 0deg 1.2deg, rgba(255,255,255,0) 1.2deg 7deg)",
        WebkitMaskImage:
          "radial-gradient(ellipse 70% 55% at 50% 46%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 70%)",
        maskImage:
          "radial-gradient(ellipse 70% 55% at 50% 46%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 70%)",
        opacity: 0.35,
        transform: `rotate(${rot}deg) scale(1.6)`,
      }}
    />
  );
};

/* big bold white glowing caption + arrow, drawn in over frames */
const Caption = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inSpring = spring({frame, fps, config: {damping: 18, stiffness: 160}});
  const arrowDraw = interpolate(frame, [20, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dash = 300;
  return (
    <>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 210,
          opacity: inSpring,
        }}
      >
        <div
          style={{
            fontFamily: "'Arial Black','Segoe UI Black',Inter,sans-serif",
            fontSize: 92,
            lineHeight: 1.02,
            color: "#FFFFFF",
            textAlign: "center",
            letterSpacing: 1,
            textShadow:
              "0 0 18px rgba(255,255,255,0.9), 0 0 46px rgba(255,255,255,0.55), 0 6px 0 rgba(10,60,120,0.35)",
            transform: `scale(${0.7 + inSpring * 0.3})`,
          }}
        >
          GRAVITY
          <br />
          DAM
        </div>
      </AbsoluteFill>
      {/* white curved arrow pointing at the dam */}
      <AbsoluteFill style={{pointerEvents: "none"}}>
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{position: "absolute", inset: 0}}
        >
          <path
            d="M 880 300 C 760 430, 620 520, 470 600"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={dash * (1 - arrowDraw)}
            style={{filter: "drop-shadow(0 0 12px rgba(255,255,255,0.9))"}}
          />
          <path
            d="M 505 545 L 455 610 L 535 600 Z"
            fill="#FFFFFF"
            opacity={arrowDraw > 0.9 ? 1 : 0}
            style={{filter: "drop-shadow(0 0 12px rgba(255,255,255,0.9))"}}
          />
        </svg>
      </AbsoluteFill>
    </>
  );
};

export const Dam3DZack: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${SKY_TOP} 0%, #4FB6FF 45%, ${SKY_BOT} 100%)`,
      }}
    >
      <Streaks />
      <ThreeCanvas
        width={1080}
        height={1920}
        style={{
          position: "absolute",
          inset: 0,
          filter: "saturate(1.35) contrast(1.08) brightness(1.04)",
        }}
        gl={{antialias: true, alpha: true}}
        camera={{fov: 46, near: 0.1, far: 400, position: [15, 9, 15]}}
        shadows
      >
        <PushIn>
          <Rig />
          <SkyWorld />
          <DamModel />
        </PushIn>
      </ThreeCanvas>
      <Caption />
    </AbsoluteFill>
  );
};
