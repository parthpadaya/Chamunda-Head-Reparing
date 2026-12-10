"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";

function Rig() {
  const g = useRef<Group>(null);
  const inner = useRef<Group>(null);
  useFrame((state, dt) => {
    if (g.current) {
      g.current.rotation.z += dt * 0.08;
      g.current.rotation.x = -0.9 + Math.sin(state.clock.elapsedTime * 0.3) * 0.08;
    }
    if (inner.current) inner.current.rotation.z -= dt * 0.25;
  });
  return (
    <group ref={g} position={[0, 0, -2]}>
      <mesh>
        <torusGeometry args={[4.2, 0.012, 8, 120]} />
        <meshBasicMaterial color="#FF6A00" transparent opacity={0.7} />
      </mesh>
      <mesh>
        <torusGeometry args={[3.4, 0.008, 8, 120]} />
        <meshBasicMaterial color="#BFC5CC" transparent opacity={0.35} />
      </mesh>
      <group ref={inner}>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 3.8, Math.sin(a) * 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.6, 12]} />
              <meshBasicMaterial color={i % 3 === 0 ? "#FF8A35" : "#BFC5CC"} wireframe transparent opacity={0.45} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export default function TechScene() {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} style={{ background: "transparent" }}>
      <Rig />
    </Canvas>
  );
}
