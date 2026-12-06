import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { C } from "./theme";
import { clamp } from "./kit";

const NAMES = ["sun", "planet", "ring", "carrier"] as const;
type Name = (typeof NAMES)[number];
const ORBIT = 20.25;
const PLANET_BASE = [168, 24, -120];
const rad = (d: number) => (d * Math.PI) / 180;

const useGeometries = () => {
  const [geo, setGeo] = useState<Record<Name, THREE.BufferGeometry> | null>(null);
  const [handle] = useState(() => delayRender("gear models"));
  useEffect(() => {
    const loader = new GLTFLoader();
    Promise.all(
      NAMES.map(
        (n) =>
          new Promise<THREE.BufferGeometry>((resolve, reject) =>
            loader.load(staticFile(`glb/${n}.glb`), (g) => {
              let found: THREE.BufferGeometry | null = null;
              g.scene.updateMatrixWorld(true);
              g.scene.traverse((o) => {
                const m = o as THREE.Mesh;
                if (m.isMesh && !found) {
                  found = m.geometry.clone();
                  found.applyMatrix4(m.matrixWorld);
                  found.computeVertexNormals();
                }
              });
              found ? resolve(found) : reject(new Error(n));
            }, undefined, reject),
          ),
      ),
    ).then((all) => {
      setGeo(Object.fromEntries(NAMES.map((n, i) => [n, all[i]])) as Record<Name, THREE.BufferGeometry>);
      continueRender(handle);
    });
  }, [handle]);
  return geo;
};

const Piece: React.FC<{ geo: THREE.BufferGeometry; color: string; at: number; pos?: [number, number, number]; rz?: number; lift?: number }> = ({ geo, color, at, pos = [0, 0, 0], rz = 0, lift = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 150, mass: 0.8 } });
  if (frame < at) return null;
  return (
    <mesh geometry={geo} position={[pos[0], pos[1], pos[2] + (1 - drop) * 70 + lift]} rotation={[0, 0, rz]} scale={0.6 + 0.4 * Math.min(1, drop)} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.02} />
    </mesh>
  );
};

/** The planetary gearbox from engine/examples, dropped in piece by piece and then driven. */
export const Gearbox: React.FC<{ width: number; height: number; drops: [number, number, number, number]; spinAt: number; zoom?: number; explode?: number; rate?: number }> = ({ width, height, drops, spinAt, zoom = 11, explode = 0, rate = 7 }) => {
  const frame = useCurrentFrame();
  const geo = useGeometries();
  // Degrees of input turn: eases in, then runs at a steady rate.
  const t = Math.max(0, frame - spinAt);
  const turn = interpolate(t, [0, 20], [0, 1], clamp) ** 2 * 60 + Math.max(0, t - 20) * rate;
  const carrier = (turn * 2) / 9;
  const yaw = interpolate(frame, [0, 300], [-0.5, 0.25]);
  return (
    <ThreeCanvas width={width} height={height} orthographic shadows camera={{ position: [70, 80, 70], zoom, near: 0.1, far: 1000 }} gl={{ antialias: true }}>
      <ambientLight intensity={1.15} />
      <directionalLight position={[40, 120, 30]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={70} shadow-camera-bottom={-70} shadow-bias={-0.0005} />
      <directionalLight position={[-60, 30, 60]} intensity={0.7} />
      <group rotation={[-Math.PI / 2, 0, yaw]}>
        {geo && (
          <>
            <Piece geo={geo.ring} color={C.front} at={drops[0]} lift={0} />
            <Piece geo={geo.carrier} color={C.side} at={drops[1]} pos={[0, 0, -3.5]} rz={rad(carrier)} lift={-explode * 14} />
            {PLANET_BASE.map((base, i) => {
              const a = rad(120 * i + carrier);
              return <Piece key={i} geo={geo.planet} color={C.top} at={drops[2] + i * 3} pos={[ORBIT * Math.cos(a), ORBIT * Math.sin(a), 0]} rz={rad(base - 0.4 * turn)} lift={explode * 12} />;
            })}
            <Piece geo={geo.sun} color="#FFB39E" at={drops[3]} rz={rad(turn)} lift={explode * 26} />
          </>
        )}
        <mesh position={[0, 0, -3.6]} receiveShadow>
          <planeGeometry args={[400, 400]} />
          <shadowMaterial opacity={0.16} />
        </mesh>
      </group>
    </ThreeCanvas>
  );
};
