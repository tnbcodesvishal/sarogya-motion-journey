import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const SNOW_COUNT = 650;
const FALL_SPEED = 0.28;
const DRIFT = 0.08;
const PARALLAX = 0.1;

function usePointer() {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return pointer;
}

function SnowField() {
  const ref = useRef<THREE.Points>(null);
  const pointer = usePointer();
  const positions = useMemo(() => {
    const a = new Float32Array(SNOW_COUNT * 3);
    for (let i = 0; i < SNOW_COUNT; i++) {
      a[i * 3] = (Math.random() - 0.5) * 26;
      a[i * 3 + 1] = (Math.random() - 0.5) * 14;
      a[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return a;
  }, []);

  const flake = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 32, 32);
    }
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => flake.dispose(), [flake]);

  useFrame((state, delta) => {
    const points = ref.current;
    if (!points) return;
    const d = Math.min(delta, 0.05);
    const attr = points.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const yi = i * 3 + 1;
      let y = (arr[yi] ?? 0) - d * (FALL_SPEED + (i % 7) * 0.05);
      if (y < -7) y = 7;
      arr[yi] = y;
      arr[i * 3] = (arr[i * 3] ?? 0) + Math.sin(t * 0.3 + i) * d * DRIFT;
    }
    attr.needsUpdate = true;
    points.rotation.y += (pointer.current.x * PARALLAX - points.rotation.y) * 0.03;
    points.rotation.x += (pointer.current.y * PARALLAX * 0.5 - points.rotation.x) * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.09} map={flake} color="#fff7ee" transparent opacity={0.85} sizeAttenuation depthWrite={false} />
    </points>
  );
}

const TERRAIN_W = 64;
const TERRAIN_H = 30;
const SCROLL_SPEED = 0.35;

function ridge(x: number, y: number, t: number) {
  const far = Math.max(0, (y + 7) / 14);
  const base = Math.sin(x * 0.45 + t * 0.15) * Math.cos(y * 0.5 + t) + Math.sin(x * 1.1 + y * 0.8 + t * 0.6) * 0.45;
  return base * (0.35 + far * 2.2);
}

function TerrainMesh() {
  const ref = useRef<THREE.Mesh>(null);
  const pointer = usePointer();
  const geometry = useMemo(() => new THREE.PlaneGeometry(34, 14, TERRAIN_W, TERRAIN_H), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime * SCROLL_SPEED;
    for (let i = 0; i < attr.count; i++) {
      attr.setZ(i, ridge(attr.getX(i), attr.getY(i), t));
    }
    attr.needsUpdate = true;
    mesh.rotation.z += (pointer.current.x * 0.06 - mesh.rotation.z) * 0.03;
  });

  return (
    <mesh ref={ref} geometry={geometry} rotation={[-1.18, 0, 0]} position={[0, -2.2, -4]}>
      <meshBasicMaterial color="#ff7350" wireframe transparent opacity={0.42} />
    </mesh>
  );
}

function Stage({ kind, active }: { kind: "snow" | "terrain"; active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 8], fov: 55, near: 0.5, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      {kind === "terrain" ? <fog attach="fog" args={["#11264c", 6, 18]} /> : null}
      {kind === "snow" ? <SnowField /> : <TerrainMesh />}
    </Canvas>
  );
}

export default Stage;
