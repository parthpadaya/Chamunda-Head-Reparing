"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ScrollState {
  progress: number;
  mx: number;
  my: number;
}

const CYL_X = [-1.35, -0.45, 0.45, 1.35];
const BOLT_X = [-1.8, -0.9, 0, 0.9, 1.8];
const BOLT_Z = [-0.88, 0.88];
const ORBIT_NODES = Array.from({ length: 8 }, (_, i) => i);

function EngineAssembly({ state }: { state: React.MutableRefObject<ScrollState> }) {
  const root = useRef<THREE.Group>(null);
  const carouselRing = useRef<THREE.Group>(null);
  const camGroup = useRef<THREE.Group>(null);
  const valveGroup = useRef<THREE.Group>(null);
  const ringOuter = useRef<THREE.Mesh>(null);
  const ringInner = useRef<THREE.Mesh>(null);
  const camFront = useRef<THREE.Group>(null);
  const camRear = useRef<THREE.Group>(null);
  const sparks = useRef<THREE.Points>(null);

  const smooth = useRef({ p: 0, mx: 0, my: 0 });

  const sparkPositions = useMemo(() => {
    const count = 160;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 3.4 + ((i * 7) % 19) * 0.28;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (((i * 13) % 41) / 41 - 0.5) * 8;
      arr[i * 3 + 2] = Math.sin(a) * r - 1.5;
    }
    return arr;
  }, []);

  useFrame((clockState, dt) => {
    const s = state.current;
    const damp = Math.min(1, dt * 5.5);
    smooth.current.p += (s.progress - smooth.current.p) * damp;
    smooth.current.mx += (s.mx - smooth.current.mx) * damp;
    smooth.current.my += (s.my - smooth.current.my) * damp;

    const p = smooth.current.p;
    const t = clockState.clock.elapsedTime;
    const angle = p * Math.PI * 2; // Full 360° revolution from top to bottom of page

    // Exploded separation peaks gently in the middle of the 360° scroll loop
    const explode = Math.sin(p * Math.PI) * 0.85;

    if (root.current) {
      // Orbit the central cylinder head along a clean 3D circular path
      const radiusX = 1.15;
      const radiusY = 0.55;
      const targetX = Math.sin(angle) * radiusX + smooth.current.mx * 0.22;
      const targetY = (Math.cos(angle) - 1) * -0.35 + Math.sin(angle) * radiusY * 0.35 - smooth.current.my * 0.16;
      const targetZ = -0.9 + Math.cos(angle) * 0.65;

      root.current.position.set(targetX, targetY, targetZ);
      root.current.rotation.y = angle + smooth.current.mx * 0.2;
      root.current.rotation.x = 0.28 + Math.sin(angle) * 0.32 + smooth.current.my * 0.12;
      root.current.rotation.z = Math.sin(angle) * 0.18;
    }

    // 360° Circular Carousel Ring of 8 pistons / valve assemblies rotating strictly with scroll
    if (carouselRing.current) {
      carouselRing.current.rotation.z = -angle;
      carouselRing.current.rotation.x = 0.52 + Math.sin(angle) * 0.22;
      carouselRing.current.rotation.y = angle * 0.5 + smooth.current.mx * 0.15;
    }

    if (camGroup.current) {
      camGroup.current.position.y = 0.72 + explode * 0.9;
    }
    if (valveGroup.current) {
      valveGroup.current.position.y = -0.58 - explode * 0.6;
    }

    if (camFront.current) camFront.current.rotation.x = t * 0.7 + angle * 2;
    if (camRear.current) camRear.current.rotation.x = -t * 0.7 - angle * 2;

    if (ringOuter.current) {
      ringOuter.current.rotation.z = angle * 1.5 + t * 0.08;
      ringOuter.current.rotation.x = -1.05 + Math.cos(angle) * 0.25;
    }
    if (ringInner.current) {
      ringInner.current.rotation.z = -angle * 2 - t * 0.12;
      ringInner.current.rotation.y = angle;
    }
    if (sparks.current) {
      sparks.current.rotation.z = -angle * 0.5;
      sparks.current.rotation.y = t * 0.03 + angle * 0.4;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#cbd5e1" />
      <directionalLight position={[5, 6, 5]} intensity={1.85} color="#f8fafc" />
      <directionalLight position={[-6, -3, 3]} intensity={0.85} color="#94a3b8" />
      <pointLight position={[3, 1.5, 3.5]} intensity={15} distance={16} color="#ff6a00" />
      <pointLight position={[-3.5, -2, 2]} intensity={9} distance={14} color="#ff8a35" />

      <group ref={root}>
        {/* Main machined aluminium cylinder head casting */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.0, 0.9, 2.0]} />
          <meshStandardMaterial color="#8c95a0" metalness={0.88} roughness={0.28} />
        </mesh>

        {/* Precision milled lower gasket deck */}
        <mesh position={[0, -0.48, 0]}>
          <boxGeometry args={[4.04, 0.08, 2.04]} />
          <meshStandardMaterial color="#d4dbe3" metalness={0.95} roughness={0.14} />
        </mesh>

        {/* 4 combustion chamber sleeves / deck rings */}
        {CYL_X.map((cx, i) => (
          <group key={cx} position={[cx, -0.5, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.34, 0.032, 12, 36]} />
              <meshStandardMaterial color={i % 2 === 0 ? "#ff7b1c" : "#e2e8f0"} metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.32, 0.32, 0.05, 24]} />
              <meshStandardMaterial color="#1e242b" metalness={0.7} roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* Head bolt bosses */}
        {BOLT_X.map((bx) =>
          BOLT_Z.map((bz) => (
            <mesh key={`${bx}-${bz}`} position={[bx, 0.49, bz]}>
              <cylinderGeometry args={[0.075, 0.075, 0.22, 6]} />
              <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.3} />
            </mesh>
          )),
        )}

        {/* Intake & exhaust side port flanges */}
        {CYL_X.map((cx) => (
          <group key={`ports-${cx}`}>
            <mesh position={[cx, 0.02, 1.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.14, 20]} />
              <meshStandardMaterial color="#4b5563" metalness={0.82} roughness={0.35} />
            </mesh>
            <mesh position={[cx, 0.02, -1.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.18, 0.2, 0.14, 20]} />
              <meshStandardMaterial color="#374151" metalness={0.82} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Exploding Upper Twin-Camshaft Assembly */}
        <group ref={camGroup} position={[0, 0.72, 0]}>
          <group ref={camFront} position={[0, 0, 0.42]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.09, 0.09, 4.25, 20]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.18} />
            </mesh>
            {CYL_X.map((cx) => (
              <group key={`cam-f-${cx}`} position={[cx, 0, 0]}>
                <mesh position={[-0.16, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.16, 0.19, 0.08, 16]} />
                  <meshStandardMaterial color="#ff6a00" metalness={0.75} roughness={0.25} />
                </mesh>
                <mesh position={[0.16, -0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.16, 0.19, 0.08, 16]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
                </mesh>
              </group>
            ))}
            <mesh position={[2.18, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.32, 0.045, 10, 28]} />
              <meshStandardMaterial color="#ff6a00" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>

          <group ref={camRear} position={[0, 0, -0.42]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.09, 0.09, 4.25, 20]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.18} />
            </mesh>
            {CYL_X.map((cx) => (
              <group key={`cam-r-${cx}`} position={[cx, 0, 0]}>
                <mesh position={[-0.16, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.16, 0.19, 0.08, 16]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0.16, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.16, 0.19, 0.08, 16]} />
                  <meshStandardMaterial color="#ff8a35" metalness={0.75} roughness={0.25} />
                </mesh>
              </group>
            ))}
            <mesh position={[2.18, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.32, 0.045, 10, 28]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        </group>

        {/* Exploding Lower 16-Valve Train */}
        <group ref={valveGroup} position={[0, -0.58, 0]}>
          {CYL_X.map((cx) =>
            [-0.17, 0.17].map((vx) =>
              [-0.18, 0.18].map((vz) => (
                <group key={`v-${cx}-${vx}-${vz}`} position={[cx + vx, 0, vz]}>
                  <mesh position={[0, 0.22, 0]}>
                    <cylinderGeometry args={[0.024, 0.024, 0.44, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.15} />
                  </mesh>
                  <mesh position={[0, 0, 0]}>
                    <cylinderGeometry args={[0.04, 0.13, 0.05, 16]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
                  </mesh>
                </group>
              )),
            ),
          )}
        </group>

        {/* Precision Orbital Measurement Rings */}
        <mesh ref={ringOuter}>
          <torusGeometry args={[3.35, 0.016, 8, 120]} />
          <meshBasicMaterial color="#ff6a00" transparent opacity={0.45} />
        </mesh>
        <mesh ref={ringInner}>
          <torusGeometry args={[2.8, 0.011, 8, 100]} />
          <meshBasicMaterial color="#bfc5cc" transparent opacity={0.25} />
        </mesh>
      </group>

      {/* 360° Scroll-Driven Circular Mechanical Carousel Ring */}
      <group ref={carouselRing} position={[0, 0, -1.6]}>
        <mesh>
          <torusGeometry args={[4.45, 0.018, 10, 140]} />
          <meshBasicMaterial color="#ff6a00" transparent opacity={0.32} />
        </mesh>
        {ORBIT_NODES.map((idx) => {
          const theta = (idx / ORBIT_NODES.length) * Math.PI * 2;
          const x = Math.cos(theta) * 4.45;
          const y = Math.sin(theta) * 4.45;
          return (
            <group key={idx} position={[x, y, 0]} rotation={[0, 0, theta]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.24, 0.36, 16]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#cbd5e1" : "#ff7b1c"}
                  metalness={0.88}
                  roughness={0.24}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.31, 0.025, 8, 24]} />
                <meshBasicMaterial color={idx % 2 === 0 ? "#ff6a00" : "#94a3b8"} transparent opacity={0.75} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Ambient 3D sparks */}
      <points ref={sparks}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparkPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.055} color="#ff7a1f" transparent opacity={0.55} sizeAttenuation />
      </points>
    </>
  );
}

export default function Scroll3DCanvas() {
  const state = useRef<ScrollState>({ progress: 0, mx: 0, my: 0 });

  useEffect(() => {
    const updateScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      state.current.progress = Math.min(1, Math.max(0, window.scrollY / max));
    };
    const onMove = (e: PointerEvent) => {
      state.current.mx = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.my = (e.clientY / window.innerHeight) * 2 - 1;
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] opacity-60" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0.2, 8.2], fov: 44 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <EngineAssembly state={state} />
      </Canvas>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,9,11,0.72)_90%)]" />
    </div>
  );
}
