import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { C } from "./theme";
import type { Node } from "./Model";

/** The lit stage every part sits on: orthographic, z up, a soft shadow on the floor. */
export const Stage3D: React.FC<{ width: number; height: number; zoom: number; yaw?: number; floor?: number; cam?: [number, number, number]; ambient?: number; children: React.ReactNode }> = ({ width, height, zoom, yaw = 0, floor = 0, cam = [70, 80, 70], ambient = 1.15, children }) => (
  <ThreeCanvas width={width} height={height} orthographic shadows camera={{ position: cam, zoom, near: 0.1, far: 2000 }} gl={{ antialias: true }}>
    <ambientLight intensity={ambient} />
    <directionalLight position={[40, 120, 30]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} shadow-bias={-0.0005} />
    <directionalLight position={[-60, 30, 60]} intensity={0.7} />
    <group rotation={[-Math.PI / 2, 0, yaw]}>
      {children}
      <mesh position={[0, 0, floor - 0.05]} receiveShadow>
        <planeGeometry args={[800, 800]} />
        <shadowMaterial opacity={0.16} />
      </mesh>
    </group>
  </ThreeCanvas>
);

export const Part: React.FC<{ nodes: Node[]; color?: string; textColor?: string; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; opacity?: number }> = ({ nodes, color = C.front, textColor = C.white, position, rotation, scale = 1, opacity = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {nodes.map((n, i) => (
      <mesh key={i} geometry={n.geo} castShadow={opacity > 0.5} receiveShadow>
        <meshStandardMaterial color={n.name.startsWith("text") ? textColor : color} roughness={0.55} metalness={0.02} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    ))}
  </group>
);
