import {ThreeCanvas} from "@remotion/three";
import React, {useEffect, useLayoutEffect, useMemo, useState} from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";

const INK = "#070B14";

/* Camera slowly orbits the diorama. */
const Orbit = ({children}: {children: React.ReactNode}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {camera} = useThree();
  const t = frame / fps;

  useLayoutEffect(() => {
    const a = 0.82 + t * 0.1;
    const r = 29 - Math.min(t * 0.35, 1.2);
    const h = 15.5 - Math.min(t * 0.22, 0.8);
    camera.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
    camera.lookAt(0.8, 0.1, 0);
    camera.updateProjectionMatrix();
  }, [camera, t]);

  return <>{children}</>;
};

const DamModel = () => {
  const [meshes, setMeshes] = useState<THREE.Mesh[]>([]);
  const {advance} = useThree();
  const handle = useMemo(() => delayRender("Loading dam diorama"), []);

  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(
      staticFile("dam3d/dam.glb"),
      (g) => {
        const arr: THREE.Mesh[] = [];
        g.scene.traverse((o) => {
          if (!(o as THREE.Mesh).isMesh) return;
          const m = o as THREE.Mesh;
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat) {
            mat.side = THREE.DoubleSide;
            if (mat.transparent) {
              mat.opacity = 0.78;
              mat.depthWrite = false;
              mat.roughness = 0.06;
              mat.metalness = 0.15;
            } else {
              mat.roughness = Math.min(1, mat.roughness + 0.05);
            }
            mat.envMapIntensity = 1.1;
          }
          m.castShadow = true;
          m.receiveShadow = true;
          arr.push(m);
        });
        setMeshes(arr);
      },
      undefined,
      () => continueRender(handle)
    );
  }, [handle]);

  /* Remotion only advances the canvas on frame changes; a still has one frame,
     so we advance manually once the async model has been added. */
  useEffect(() => {
    if (!meshes.length) return;
    advance(performance.now());
    const t = setTimeout(() => {
      advance(performance.now());
      continueRender(handle);
    }, 250);
    return () => clearTimeout(t);
  }, [meshes, handle, advance]);

  return (
    <>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
};

const Rig = () => (
  <>
    <ambientLight intensity={0.5} />
    <hemisphereLight args={["#9BD8FF", "#0A1020", 1.1]} />
    <directionalLight position={[9, 14, 8]} intensity={3.1} color="#EAF6FF" />
    <directionalLight position={[-10, 7, -8]} intensity={1.6} color="#2E8BFF" />
    <pointLight position={[6, 5, 6]} intensity={55} color="#FFB347" distance={26} decay={2} />
    <pointLight position={[-7, 8, -4]} intensity={40} color="#35C3FF" distance={30} decay={2} />
  </>
);

export const Dam3DTest: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 50% at 50% 52%, #122640 0%, #0A1424 45%, #04060C 100%)",
        }}
      />
      <ThreeCanvas
        width={1080}
        height={1920}
        style={{position: "absolute", inset: 0}}
        gl={{antialias: true, alpha: true}}
        camera={{fov: 33, near: 0.1, far: 300, position: [18, 16, 18]}}
        shadows
      >
        <Orbit>
          <Rig />
          <DamModel />
        </Orbit>
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.62) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
