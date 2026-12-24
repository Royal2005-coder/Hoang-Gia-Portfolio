"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Html } from "@react-three/drei";
import * as THREE from "three";
import { SNOISE_GLSL } from "../noiseGlsl";

/* Living Intelligence Engine — an infinite data-stream field flowing under
   Medallion layers (Bronze → Silver → Gold) that feed a rotating neural
   intelligence core. Illustrative motion only: not live telemetry. */

const ACCENT = "#b5cb79";
const PAPER = "#f5f3ef";

type LayerDef = {
  name: string;
  sub: string;
  color: string;
  y: number;
  size: number;
};

const LAYERS: LayerDef[] = [
  { name: "BRONZE", sub: "raw ingestion", color: "#b8875c", y: -1.5, size: 3.4 },
  { name: "SILVER", sub: "modelled · tested", color: "#c3c8cf", y: -0.6, size: 3.1 },
  { name: "GOLD", sub: "served marts", color: "#d9c27a", y: 0.3, size: 2.8 },
];

const CORE_Y = 1.55;
const CORE_RADIUS = 0.82;

/* deterministic pseudo-random (render-pure, stable across renders) */
function seeded(i: number): number {
  const n = Math.sin(i * 78.233 + 19.19) * 43758.5453;
  return n - Math.floor(n);
}

/* ---------- infinite data stream field (GPU points, shader waves) ---------- */

const STREAM_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aRand;
  varying float vH;
  varying float vFade;
  varying float vGlow;
  ${SNOISE_GLSL}
  float potential(vec2 p, float t) {
    return snoise(vec3(p * 0.16, t * 0.06));
  }
  vec2 curl(vec2 p, float t) {
    float e = 0.2;
    float dx = potential(p + vec2(e, 0.0), t) - potential(p - vec2(e, 0.0), t);
    float dy = potential(p + vec2(0.0, e), t) - potential(p - vec2(0.0, e), t);
    return vec2(dy, -dx) / (2.0 * e);
  }
  void main() {
    vec3 p = position;
    float t = uTime;
    /* Curl-noise swirl across the terrain plane, matching the page
       background's material so hero and stream read as one surface. */
    vec2 flow = curl(p.xz, t);
    p.xz += flow * 0.35;
    float swell = snoise(vec3(p.x * 0.09, p.z * 0.09, t * 0.05));
    float chop = snoise(vec3(p.x * 0.3 + 17.0, p.z * 0.3, t * 0.11));
    float wave = swell * 0.34 + chop * 0.1
               + sin((p.x + p.z) * 0.28 + t * 0.55 + aRand * 3.0) * 0.05;
    /* Cursor: points near the pointer ripple, part gently across the
       plane and light up — the same gesture as the page background,
       kept a touch subtler inside the hero frame. */
    float d = distance(p.xz, uMouse);
    float infl = exp(-d * d * 0.22);
    float ripple = infl * sin(d * 2.6 - t * 4.2) * 0.26;
    vec2 away = d > 0.001 ? normalize(p.xz - uMouse) : vec2(0.0);
    p.xz += away * infl * 0.34;
    p.y += wave + ripple + infl * 0.14;
    vH = clamp(0.5 + (wave + ripple) * 1.5, 0.0, 1.0);
    vGlow = infl;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * uPixelRatio * (1.0 / -mv.z) * (1.0 + infl * 0.35);
    vFade = smoothstep(17.0, 6.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const STREAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColorLow;
  uniform vec3 uColorHigh;
  varying float vH;
  varying float vFade;
  varying float vGlow;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    /* Crisp grain, matching the page background's harder falloff. */
    float alpha = smoothstep(0.5, 0.26, length(uv));
    vec3 col = mix(uColorLow, uColorHigh, vH);
    col = mix(col, uColorHigh * 1.2, vGlow * 0.5);
    gl_FragColor = vec4(col, alpha * vFade * (0.58 + vGlow * 0.3));
  }
`;

function DataStreamField({ hiDensity }: { hiDensity: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const mouse = useRef(new THREE.Vector2(0, 0));

  const { geometry, material } = useMemo(() => {
    const cols = hiDensity ? 140 : 84;
    const rows = hiDensity ? 80 : 48;
    const width = 18;
    const depth = 12;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const rands = new Float32Array(count);
    let k = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        positions[k * 3] = (c / (cols - 1) - 0.5) * width;
        positions[k * 3 + 1] = 0;
        positions[k * 3 + 2] = (r / (rows - 1) - 0.5) * depth;
        rands[k] = seeded(k * 3 + 7);
        k++;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: STREAM_VERTEX,
      fragmentShader: STREAM_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uSize: { value: 26 },
        uPixelRatio: { value: 1 },
        uColorLow: { value: new THREE.Color("#5d6b52") },
        uColorHigh: { value: new THREE.Color(ACCENT) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [hiDensity]);

  useFrame(({ clock, pointer, viewport }) => {
    const mat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (!mat) return;
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uPixelRatio.value = viewport.dpr;
    const tx = pointer.x * 7.5;
    const tz = -pointer.y * 4.5 + 1.0;
    mouse.current.x = THREE.MathUtils.lerp(mouse.current.x, tx, 0.12);
    mouse.current.y = THREE.MathUtils.lerp(mouse.current.y, tz, 0.12);
    (mat.uniforms.uMouse.value as THREE.Vector2).copy(mouse.current);
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      position={[0, -2.85, 0]}
      frustumCulled={false}
    />
  );
}

/* ---------- neural intelligence core (rotating sphere mesh) ---------- */

const CORE_NODES = 52;
const PULSE_COUNT = 14;

function fibonacciSphere(count: number, radius: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius));
  }
  return pts;
}

function nearestEdges(pts: THREE.Vector3[], k: number): [number, number][] {
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  pts.forEach((p, i) => {
    const sorted = pts
      .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
      .filter((e) => e.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, k);
    sorted.forEach(({ j }) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    });
  });
  return edges;
}

const CORE_POINTS = fibonacciSphere(CORE_NODES, CORE_RADIUS);
const CORE_EDGES = nearestEdges(CORE_POINTS, 3);

function NeuralCore({ explodeRef }: { explodeRef: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const spinner = useRef<THREE.Group>(null);
  const nodes = useRef<THREE.InstancedMesh>(null);
  const pulses = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const wireGeometry = useMemo(
    () => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(CORE_RADIUS, 2)),
    [],
  );
  const edgeGeometry = useMemo(() => {
    const positions = new Float32Array(CORE_EDGES.length * 6);
    CORE_EDGES.forEach(([a, b], i) => {
      const pa = CORE_POINTS[a];
      const pb = CORE_POINTS[b];
      positions.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const explode = explodeRef.current ?? 0;
    if (group.current) {
      group.current.position.y = CORE_Y + explode * 0.9 + Math.sin(t * 0.7) * 0.04;
    }
    if (spinner.current) {
      spinner.current.rotation.y += delta * 0.14;
      spinner.current.rotation.x = Math.sin(t * 0.18) * 0.22;
    }
    if (nodes.current) {
      CORE_POINTS.forEach((p, i) => {
        dummy.position.copy(p);
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.0 + i * 1.37), 3);
        dummy.scale.setScalar(0.8 + 0.7 * pulse);
        dummy.updateMatrix();
        nodes.current!.setMatrixAt(i, dummy.matrix);
        color.set(ACCENT).multiplyScalar(0.5 + 0.55 * pulse);
        nodes.current!.setColorAt(i, color);
      });
      nodes.current.instanceMatrix.needsUpdate = true;
      if (nodes.current.instanceColor) nodes.current.instanceColor.needsUpdate = true;
    }
    if (pulses.current) {
      for (let i = 0; i < PULSE_COUNT; i++) {
        const edge = CORE_EDGES[(i * 11 + Math.floor(t * 0.8 + i * 2.3)) % CORE_EDGES.length];
        const a = CORE_POINTS[edge[0]];
        const b = CORE_POINTS[edge[1]];
        const f = (t * 0.6 + i / PULSE_COUNT) % 1;
        dummy.position.lerpVectors(a, b, f);
        dummy.scale.setScalar(0.7 + 0.6 * Math.sin(f * Math.PI));
        dummy.updateMatrix();
        pulses.current.setMatrixAt(i, dummy.matrix);
      }
      pulses.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={group} position={[0, CORE_Y, 0]}>
      <group ref={spinner}>
        <lineSegments geometry={wireGeometry}>
          <lineBasicMaterial color="#93a97e" transparent opacity={0.22} />
        </lineSegments>
        <lineSegments geometry={edgeGeometry}>
          <lineBasicMaterial color="#8a9a6a" transparent opacity={0.45} />
        </lineSegments>
        <mesh>
          <icosahedronGeometry args={[0.3, 1]} />
          <meshBasicMaterial color={ACCENT} transparent opacity={0.16} wireframe />
        </mesh>
        <instancedMesh ref={nodes} args={[undefined, undefined, CORE_POINTS.length]}>
          <sphereGeometry args={[0.042, 14, 14]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={pulses} args={[undefined, undefined, PULSE_COUNT]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshBasicMaterial color="#eef6d2" toneMapped={false} />
        </instancedMesh>
      </group>
      <Html position={[0, 1.22, 0]} center zIndexRange={[10, 0]} wrapperClass="engine-label-wrap">
        <span className="engine-label engine-label-accent">INFERENCE CORE</span>
      </Html>
    </group>
  );
}

/* ---------- medallion slabs ---------- */

function Slab({
  layer,
  index,
  explodeRef,
}: {
  layer: LayerDef;
  index: number;
  explodeRef: React.RefObject<number>;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const explode = explodeRef.current ?? 0;
    if (group.current) {
      group.current.position.y =
        layer.y + explode * index * 0.5 + Math.sin(t * 0.6 + index * 0.9) * 0.03;
    }
  });
  return (
    <group ref={group} position={[0, layer.y, 0]}>
      <mesh>
        <boxGeometry args={[layer.size, 0.16, layer.size]} />
        <meshStandardMaterial
          color={layer.color}
          metalness={0.65}
          roughness={0.38}
          transparent
          opacity={0.92}
        />
        <Edges color={layer.color} />
      </mesh>
      <gridHelper
        args={[layer.size, 8, layer.color, layer.color]}
        position={[0, 0.09, 0]}
        material-transparent
        material-opacity={0.2}
      />
      <Html
        position={[0, 0.2, layer.size / 2 + 0.1]}
        center
        zIndexRange={[10, 0]}
        wrapperClass="engine-label-wrap"
      >
        <span className="engine-label" style={{ color: layer.color }}>
          {layer.name}
          <small>{layer.sub}</small>
        </span>
      </Html>
    </group>
  );
}

/* ---------- serving ring ---------- */

function ServingRing({ explodeRef }: { explodeRef: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const COUNT = 8;
  const RADIUS = 1.5;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const explode = explodeRef.current ?? 0;
    if (group.current) {
      group.current.position.y = CORE_Y + explode * 0.9;
      group.current.rotation.y = t * 0.18;
    }
  });
  return (
    <group ref={group} position={[0, CORE_Y, 0]}>
      {Array.from({ length: COUNT }, (_, i) => {
        const a = (i / COUNT) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * RADIUS, 0, Math.sin(a) * RADIUS]}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshStandardMaterial color={PAPER} metalness={0.4} roughness={0.4} />
            <Edges color={PAPER} />
          </mesh>
        );
      })}
      <Html position={[0, -0.55, RADIUS]} center zIndexRange={[10, 0]} wrapperClass="engine-label-wrap">
        <span className="engine-label">SERVING</span>
      </Html>
    </group>
  );
}

/* ---------- rising data particles ---------- */

const C_BRONZE = new THREE.Color("#d9a06b");
const C_SILVER = new THREE.Color("#d7dbe0");
const C_GOLD = new THREE.Color("#ecd28a");
const C_ACCENT = new THREE.Color(ACCENT);
const tmpColor = new THREE.Color();

function particleColor(y: number, out: THREE.Color) {
  if (y < -0.6) out.copy(C_BRONZE).lerp(C_SILVER, THREE.MathUtils.clamp((y + 1.5) / 0.9, 0, 1));
  else if (y < 0.3) out.copy(C_SILVER).lerp(C_GOLD, THREE.MathUtils.clamp((y + 0.6) / 0.9, 0, 1));
  else out.copy(C_GOLD).lerp(C_ACCENT, THREE.MathUtils.clamp((y - 0.3) / 1.1, 0, 1));
  return out;
}

function DataParticles({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const seeds = useMemo(() => {
    const arr = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      arr[i * 4] = seeded(i * 4); // phase
      arr[i * 4 + 1] = 0.5 + seeded(i * 4 + 1) * 0.7; // speed
      arr[i * 4 + 2] = (seeded(i * 4 + 2) - 0.5) * 3.0; // lane x
      arr[i * 4 + 3] = (seeded(i * 4 + 3) - 0.5) * 3.0; // lane z
    }
    return arr;
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return geo;
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
    const col = geometry.getAttribute("color") as THREE.BufferAttribute;
    const Y0 = -2.5;
    const Y1 = 2.7;
    for (let i = 0; i < count; i++) {
      const phase = seeds[i * 4];
      const speed = seeds[i * 4 + 1];
      const laneX = seeds[i * 4 + 2];
      const laneZ = seeds[i * 4 + 3];
      const f = (phase + t * 0.045 * speed) % 1;
      const y = Y0 + f * (Y1 - Y0);
      // funnel toward the core as particles rise, then fan out to the ring
      const funnel = THREE.MathUtils.clamp((y + 1.4) / 2.9, 0, 1);
      const spread = 1 - funnel * 0.82;
      let x = laneX * spread + Math.sin(t * 1.4 + i) * 0.05;
      let z = laneZ * spread + Math.cos(t * 1.2 + i * 1.7) * 0.05;
      if (y > CORE_Y) {
        const out = THREE.MathUtils.clamp((y - CORE_Y) / 0.9, 0, 1);
        const ang = Math.atan2(laneZ, laneX) + t * 0.18;
        const r = 0.25 + out * 1.25;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
      }
      pos.setXYZ(i, x, y, z);
      particleColor(y, tmpColor);
      col.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/* ---------- camera rig: parallax + scroll explode ---------- */

function Rig({ explodeRef }: { explodeRef: React.RefObject<number> }) {
  const { camera, pointer } = useThree();
  const target = useRef(new THREE.Vector3());
  useFrame(() => {
    const scrollF = THREE.MathUtils.clamp(window.scrollY / (window.innerHeight * 0.85), 0, 1);
    explodeRef.current = THREE.MathUtils.lerp(explodeRef.current ?? 0, scrollF, 0.06);
    target.current.set(5.4 + pointer.x * 0.9, 3.2 + pointer.y * 0.6, 6.6);
    camera.position.lerp(target.current, 0.045);
    camera.lookAt(0, 0.15 + (explodeRef.current ?? 0) * 0.4, 0);
  });
  return null;
}

/* ---------- scene root ---------- */

export default function EngineScene({
  active,
  particleCount,
}: {
  active: boolean;
  particleCount: number;
}) {
  const explodeRef = useRef(0);
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [5.4, 3.2, 6.6], fov: 42, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 9, 4]} intensity={1.6} />
      <pointLight position={[0, CORE_Y + 0.4, 0]} intensity={14} color={ACCENT} distance={7} />
      <DataStreamField hiDensity={particleCount > 600} />
      {LAYERS.map((layer, i) => (
        <Slab key={layer.name} layer={layer} index={i} explodeRef={explodeRef} />
      ))}
      <NeuralCore explodeRef={explodeRef} />
      <ServingRing explodeRef={explodeRef} />
      <DataParticles count={particleCount} />
      <Rig explodeRef={explodeRef} />
    </Canvas>
  );
}
