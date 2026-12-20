import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

const SNOW_COUNT = 650;
const FALL_SPEED = 0.28;
const DRIFT = 0.08;
const PARALLAX = 0.1;
/** Easing rate per second; equals the old 3%-per-frame easing at 60 fps, but the same speed at any refresh rate. */
const EASE = 1.83;
const MAX_STEP = 0.05;
/** Above this average frame time the canvas drops to 1x pixels to keep motion even. */
const SLOW_FRAME = 1 / 38;

// One shared mouse listener. Touch is ignored: a finger dragging the page would tilt the scene while it scrolls.
const pointer = { x: 0, y: 0 };
let pointerUsers = 0;
function onPointerMove(e: PointerEvent) {
  if (e.pointerType !== "mouse") return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
}
function usePointer() {
  useEffect(() => {
    if (pointerUsers++ === 0) window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      if (--pointerUsers === 0) window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);
  return pointer;
}

const ease = (step: number) => 1 - Math.exp(-EASE * step);

function SnowField() {
  const ref = useRef<THREE.Points>(null);
  const mouse = usePointer();
  const time = useRef(0);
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

  useFrame((_, delta) => {
    const points = ref.current;
    if (!points) return;
    const d = Math.min(delta, MAX_STEP);
    // Own clock: it stops while the scene is paused off-screen, so nothing jumps when it comes back.
    time.current += d;
    const t = time.current;
    const attr = points.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const yi = i * 3 + 1;
      let y = (arr[yi] ?? 0) - d * (FALL_SPEED + (i % 7) * 0.05);
      if (y < -7) y += 14;
      arr[yi] = y;
      arr[i * 3] = (arr[i * 3] ?? 0) + Math.sin(t * 0.3 + i) * d * DRIFT;
    }
    attr.needsUpdate = true;
    const k = ease(d);
    points.rotation.y += (mouse.x * PARALLAX - points.rotation.y) * k;
    points.rotation.x += (mouse.y * PARALLAX * 0.5 - points.rotation.x) * k;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} usage={THREE.DynamicDrawUsage} />
      </bufferGeometry>
      <pointsMaterial size={0.09} map={flake} color="#fff7ee" transparent opacity={0.85} sizeAttenuation depthWrite={false} />
    </points>
  );
}

const TERRAIN_W = 64;
const TERRAIN_H = 30;
const SCROLL_SPEED = 0.35;

// The ridges are shaped on the graphics chip, so the phone's processor no longer rebuilds 2,000 points every frame.
const RIDGE_GLSL = `
uniform float uTime;
float ridge(vec2 p, float t) {
  float far = max(0.0, (p.y + 7.0) / 14.0);
  float base = sin(p.x * 0.45 + t * 0.15) * cos(p.y * 0.5 + t) + sin(p.x * 1.1 + p.y * 0.8 + t * 0.6) * 0.45;
  return base * (0.35 + far * 2.2);
}
`;

function TerrainMesh() {
  const ref = useRef<THREE.Mesh>(null);
  const mouse = usePointer();
  const geometry = useMemo(() => new THREE.PlaneGeometry(34, 14, TERRAIN_W, TERRAIN_H), []);
  const uTime = useMemo(() => ({ value: 0 }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: "#ff7350", wireframe: true, transparent: true, opacity: 0.42 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms["uTime"] = uTime;
      shader.vertexShader = RIDGE_GLSL + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.z = ridge(position.xy, uTime);");
    };
    return m;
  }, [uTime]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const d = Math.min(delta, MAX_STEP);
    uTime.value += d * SCROLL_SPEED;
    mesh.rotation.z += (mouse.x * 0.06 - mesh.rotation.z) * ease(d);
  });

  return <mesh ref={ref} geometry={geometry} material={material} frustumCulled={false} rotation={[-1.18, 0, 0]} position={[0, -2.2, -4]} />;
}

/** Drops to 1x pixels once, and stays there, when the device cannot hold a steady frame rate. */
function SteadyFrames() {
  const setDpr = useThree((s) => s.setDpr);
  const acc = useRef({ time: 0, frames: 0, lowered: false });
  useFrame((_, delta) => {
    const a = acc.current;
    if (a.lowered || delta > 0.25) return; // ignore the gap after a pause
    a.time += delta;
    a.frames += 1;
    if (a.frames < 90) return;
    if (a.time / a.frames > SLOW_FRAME) {
      a.lowered = true;
      setDpr(1);
    }
    a.time = 0;
    a.frames = 0;
  });
  return null;
}

/** Frame-time readout, shown only when the page address ends with ?stats. */
function Readout({ el, label }: { el: RefObject<HTMLElement | null>; label: string }) {
  const gl = useThree((s) => s.gl);
  const acc = useRef({ ms: 0, frames: 0, worst: 0 });
  useFrame((_, delta) => {
    const a = acc.current;
    a.ms += delta * 1000;
    a.frames += 1;
    a.worst = Math.max(a.worst, delta * 1000);
    if (a.ms < 500 || !el.current) return;
    el.current.textContent = `${label}: frame ${(a.ms / a.frames).toFixed(1)} ms, worst ${a.worst.toFixed(0)} ms, ${gl.info.render.calls} draw calls, ${gl.getPixelRatio()}x`;
    acc.current = { ms: 0, frames: 0, worst: 0 };
  });
  return null;
}

function Stage({ kind, active }: { kind: "snow" | "terrain"; active: boolean }) {
  const stats = useMemo(() => new URLSearchParams(window.location.search).has("stats"), []);
  const statsEl = useRef<HTMLDivElement>(null);
  return (
    <>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0, 8], fov: 55, near: 0.5, far: 40 }}
        // Soft snow sprites gain nothing from edge smoothing; the terrain's thin lines keep it.
        gl={{ antialias: kind === "terrain", alpha: true, powerPreference: "low-power", stencil: false }}
        // Do not re-measure on every scroll event, and wait for a resize to settle (address bar sliding away on phones).
        resize={{ scroll: false, debounce: { scroll: 0, resize: 200 } }}
        style={{ pointerEvents: "none" }}
      >
        {kind === "terrain" ? <fog attach="fog" args={["#11264c", 6, 18]} /> : null}
        {kind === "snow" ? <SnowField /> : <TerrainMesh />}
        <SteadyFrames />
        {stats ? <Readout el={statsEl} label={kind} /> : null}
      </Canvas>
      {stats ? (
        <div ref={statsEl} style={{ position: "fixed", left: 8, bottom: kind === "snow" ? 30 : 8, zIndex: 9999, font: "12px/1.4 monospace", color: "#fff", background: "rgba(0,0,0,.7)", padding: "2px 6px", borderRadius: 4 }} />
      ) : null}
    </>
  );
}

export default Stage;
