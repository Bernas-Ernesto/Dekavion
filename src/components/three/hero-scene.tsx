"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Edges, Environment, Lightformer } from "@react-three/drei";

/**
 * Hero 3D scene: one folded paper plane gliding in a slow figure-eight and
 * banking into its turns. The plane is generated in code, so there is no model
 * file to download. To use a designer-made model instead, export a .glb to
 * /public/models and load it with drei's useGLTF.
 */

const palette = {
  paper: "#fbf8f2",
  beige: "#e9dfcd",
  crease: "#cfc4b1",
  blue: "#0892fd",
  ink: "#2a2c31",
};

type SceneProps = {
  /** Render loop runs only while the hero is visible and motion is allowed. */
  active: boolean;
  reducedMotion: boolean;
  /** Called once the WebGL context is ready, so the parent can fade the canvas in. */
  onReady?: () => void;
};

export default function HeroScene({ active, reducedMotion, onReady }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 6], fov: 40 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active && !reducedMotion ? "always" : "demand"}
      onCreated={() => onReady?.()}
      aria-hidden
    >
      <ambientLight intensity={0.9} />
      <hemisphereLight args={[palette.paper, palette.beige, 0.9]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <directionalLight position={[0, 1, 6]} intensity={0.8} />
      <directionalLight position={[-4, -2, 2]} intensity={0.5} color={palette.blue} />

      <Pointer>
        <PaperPlane animate={!reducedMotion} />
      </Pointer>

      <ContactShadows position={[0, -1.55, 0]} opacity={0.2} scale={8} blur={2.8} far={4} color={palette.ink} />

      {/* Studio lighting built from light panels (no HDR file to fetch). */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color={palette.blue} position={[-5, 0, 2]} scale={[2, 6, 1]} />
        <Lightformer form="circle" intensity={1.5} position={[4, 1, 4]} scale={2} />
      </Environment>
    </Canvas>
  );
}

/** Gently turns the scene toward the cursor (parallax). */
function Pointer({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 3);
    g.rotation.y += (target.current.x * 0.3 - g.rotation.y) * k;
    g.rotation.x += (target.current.y * 0.15 - g.rotation.x) * k;
  });

  return <group ref={group}>{children}</group>;
}

/**
 * Classic dart-fold paper plane; the nose points along +Z.
 * Each wing is two facets (an inner flap and the outer wing) so the folds catch
 * the light, and the keel hangs underneath. Group 0 is the wings, group 1 the keel.
 */
function usePaperPlaneGeometry() {
  return useMemo(() => {
    const N = [0, 0, 1.5]; // nose
    const T = [0, 0, -1.05]; // tail, on the spine
    const CL = [-0.38, 0.06, -1.08]; // wing crease, left
    const CR = [0.38, 0.06, -1.08];
    const WL = [-1.15, 0.2, -1.12]; // wing tip, left
    const WR = [1.15, 0.2, -1.12];
    const KL = [-0.03, -0.42, -0.98]; // keel bottom, left side
    const KR = [0.03, -0.42, -0.98];

    const wings = [N, CL, T, N, WL, CL, N, T, CR, N, CR, WR];
    const keel = [N, T, KL, N, KR, T, N, KL, KR];

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([...wings, ...keel].flat(), 3));
    g.addGroup(0, wings.length, 0);
    g.addGroup(wings.length, keel.length, 1);
    g.computeVertexNormals(); // non-indexed, so this gives crisp folded facets
    return g;
  }, []);
}

function PaperPlane({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const geometry = usePaperPlaneGeometry();
  const ahead = useMemo(() => new THREE.Vector3(), []);

  // Position on a slow figure-eight flight path, kept near the centre of the frame.
  const pathAt = (t: number, out: THREE.Vector3) =>
    out.set(Math.sin(t * 0.42) * 0.6, 0.15 + Math.sin(t * 0.84) * 0.22, Math.cos(t * 0.42) * 0.4);

  useFrame(({ clock }) => {
    const plane = ref.current;
    if (!plane) return;
    // Without motion, hold a three-quarter pose that shows off the folds.
    const t = animate ? clock.elapsedTime + 1.6 : 1.6;
    pathAt(t, plane.position);
    pathAt(t + 0.15, ahead);
    plane.lookAt(ahead);
    // Bank into turns, plus a small flutter like paper riding the air.
    plane.rotateZ(-Math.cos(t * 0.42) * 0.5 + Math.sin(t * 2.3) * 0.03);
  });

  return (
    <group ref={ref} scale={0.85}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial attach="material-0" color={palette.paper} roughness={0.6} side={THREE.DoubleSide} flatShading />
        <meshStandardMaterial attach="material-1" color={palette.beige} roughness={0.7} side={THREE.DoubleSide} flatShading />
        <Edges threshold={8} color={palette.crease} lineWidth={1.2} />
      </mesh>
    </group>
  );
}
