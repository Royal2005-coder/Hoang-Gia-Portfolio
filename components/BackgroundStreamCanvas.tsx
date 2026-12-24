"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SNOISE_GLSL } from "./noiseGlsl";

/* Infinite Data Stream — a full-page perspective terrain of GPU points:
   a ground plane of data receding to a dark horizon, flowing endlessly
   toward the viewer. Same material as the hero's DataStreamField (the
   point field under the Medallion layers), stretched across the whole
   page so hero and background read as one data surface. Particles are
   advected sideways by a curl-noise field (soft smoke-like eddies) and
   ride a simplex-noise terrain swell, so the surface undulates with
   spatial depth. Scroll progress drives the colour journey (Bronze →
   Silver → Gold → Accent) so the whole page reads as one data
   pipeline: raw at the top, served intelligence at the bottom. The
   cursor is raycast onto the ground plane and pushes, lifts and
   lights the terrain (with a delayed trail centre, so sweeps leave a
   wake), scroll velocity energises the field, and per-particle
   parallax adds depth. Illustrative motion only: not live telemetry. */

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uScroll;
  uniform float uScrollBoost;
  uniform float uParallax;
  uniform vec2 uMouse;
  uniform vec2 uMouseTrail;
  uniform float uMouseVel;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uWidth;
  uniform float uDepth;
  uniform float uCenterZ;
  attribute float aRand;
  varying float vH;
  varying float vX;
  varying float vRand;
  varying float vGlow;
  varying float vFade;
  ${SNOISE_GLSL}
  float potential(vec2 p, float t) {
    return snoise(vec3(p * 0.09, t * 0.045));
  }
  vec2 curl(vec2 p, float t) {
    float e = 0.35;
    float dx = potential(p + vec2(e, 0.0), t) - potential(p - vec2(e, 0.0), t);
    float dy = potential(p + vec2(0.0, e), t) - potential(p - vec2(0.0, e), t);
    return vec2(dy, -dx) / (2.0 * e);
  }
  /* Cursor influence: gaussian falloff around a centre on the ground
     plane, used for both the live cursor and its delayed trail so a
     fast sweep leaves a fading wake in the terrain. */
  float influence(vec2 p, vec2 centre, float radius) {
    float d = distance(p, centre);
    return exp(-(d * d) / (radius * radius));
  }
  void main() {
    vec3 p = position;
    float t = uTime;
    /* Infinite flow toward the viewer: rows stream from the horizon to
       the foreground and wrap seamlessly along Z. Speed is mostly
       uniform so the grid stays coherent as a terrain surface, with a
       little per-particle variance; parallax drifts each point against
       the scroll inside the wrap for spatial depth. */
    float travelled = t * uSpeed * (0.85 + aRand * 0.3);
    float par = uParallax * (0.35 + aRand * 0.9);
    float z = mod(p.z - uCenterZ + uDepth * 0.5 + travelled + par, uDepth)
      - uDepth * 0.5 + uCenterZ;
    p.z = z;
    /* Curl-noise swirl: the flowing terrain is swept sideways in
       eddies across the ground plane. */
    vec2 flow = curl(vec2(p.x, z), t);
    p.xz += flow * (0.5 + uScroll * 0.2);
    /* Terrain undulation on Y: broad swells plus finer chop. Scrolling
       fast lifts the swell amplitude, then it settles back. */
    float swell = snoise(vec3(p.x * 0.05, z * 0.05, t * 0.035));
    float chop = snoise(vec3(p.x * 0.16 + 31.0, z * 0.16, t * 0.08));
    float terrain = swell * 0.6 + chop * 0.2;
    /* Cursor on the ground plane: points near the pointer are gently
       parted across the terrain, lifted and lit up; the delayed trail
       centre repeats the effect at lower strength, so sweeping the
       cursor leaves a short, soft wake. Forces stay light — fine data
       dust, not a blob. A faster cursor widens the effect slightly. */
    float radius = 2.8 + uMouseVel * 1.0;
    float live = influence(p.xz, uMouse, radius);
    float wake = influence(p.xz, uMouseTrail, radius * 1.15) * 0.35;
    float glow = clamp(live + wake, 0.0, 1.0);
    float d = distance(p.xz, uMouse);
    vec2 away = d > 0.001 ? normalize(p.xz - uMouse) : vec2(0.0);
    float dt2 = distance(p.xz, uMouseTrail);
    vec2 awayTrail = dt2 > 0.001 ? normalize(p.xz - uMouseTrail) : vec2(0.0);
    p.xz += away * live * (0.42 + uMouseVel * 0.35);
    p.xz += awayTrail * wake * 0.22;
    float ripple = live * sin(d * 1.4 - t * 3.0) * 0.32;
    float amp = (0.85 + uScroll * 0.3) * (1.0 + uScrollBoost * 0.55);
    p.y += (terrain + ripple) * amp + glow * 0.45;
    vH = clamp(0.5 + (terrain * 0.55 + ripple) * 0.9, 0.0, 1.0);
    vX = p.x / uWidth + 0.5;
    vRand = aRand;
    vGlow = glow;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = -mv.z;
    gl_PointSize = min(
      uSize * uPixelRatio * (1.0 / dist) * (1.0 + glow * 0.4),
      12.0 * uPixelRatio
    );
    /* Horizon melt: distant rows fade into the dark sky. Near-row
       dimming: the closest rows (largest on screen, bottom of the
       viewport) are softened so body text stays readable. */
    float farFade = smoothstep(29.0, 15.0, dist);
    float nearFade = mix(0.45, 1.0, smoothstep(7.0, 12.0, dist));
    vFade = farFade * nearFade;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uScrollBoost;
  uniform vec3 uBronze;
  uniform vec3 uSilver;
  uniform vec3 uGold;
  uniform vec3 uAccent;
  uniform vec3 uPaper;
  varying float vH;
  varying float vX;
  varying float vRand;
  varying float vGlow;
  varying float vFade;
  vec3 journey(float s) {
    vec3 c = mix(uBronze, uSilver, smoothstep(0.0, 0.45, s));
    c = mix(c, uGold, smoothstep(0.45, 0.75, s));
    c = mix(c, uAccent, smoothstep(0.75, 1.0, s));
    return c;
  }
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    /* Crisp disc with a hard falloff — fine grains, no soft halo. */
    float a = smoothstep(0.5, 0.3, length(uv));
    vec3 base = journey(uScroll);
    vec3 col = mix(base * 0.6, mix(base, uPaper, 0.4), vH);
    /* Sparse sparkle layer: the top ~8% of particles twinkle brighter so
       the field reads as living data, not a flat dot grid. */
    float sparkle = smoothstep(0.92, 1.0, vRand)
      * (0.55 + 0.45 * sin(uTime * 2.2 + vRand * 40.0));
    col += sparkle * 0.35;
    /* Cursor glow: points under the pointer brighten gently toward paper. */
    col = mix(col, mix(base, uPaper, 0.55), vGlow * 0.5);
    /* The centre lane (where body text sits) stays dimmer; the field is
       at full strength toward the edges. */
    float lane = 0.52 + 0.48 * smoothstep(0.0, 0.55, abs(vX - 0.5) * 2.0);
    float alpha = a * vFade * lane * (0.24 + 0.38 * vH) * (0.6 + 0.4 * vRand);
    alpha += a * vFade * sparkle * 0.3;
    alpha += a * vGlow * 0.32;
    alpha *= 1.0 + uScrollBoost * 0.35;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* Perspective terrain rig: camera raised above the ground plane,
   looking down at an angle so rows recede to a horizon in the upper
   third of the screen and the sky above stays dark for nav/headlines. */
const FOV = 50;
const CAMERA_POS = new THREE.Vector3(0, 6.5, 11);
const LOOK_AT = new THREE.Vector3(0, 0, -4);
const DEPTH = 26;
const CENTER_Z = -5;
const BASE_SPEED = 0.55;
const MAX_COLS = 150;
const MAX_ROWS = 110;

function seeded(i: number): number {
  const n = Math.sin(i * 78.233 + 19.19) * 43758.5453;
  return n - Math.floor(n);
}

function buildGeometry(width: number, spacing: number) {
  const cols = Math.min(MAX_COLS, Math.max(8, Math.round(width / spacing)));
  const rows = Math.min(MAX_ROWS, Math.max(8, Math.round(DEPTH / spacing)));
  const count = cols * rows;
  const positions = new Float32Array(count * 3);
  const rands = new Float32Array(count);
  let k = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      positions[k * 3] = (c / (cols - 1) - 0.5) * width;
      positions[k * 3 + 1] = 0;
      positions[k * 3 + 2] = (r / (rows - 1) - 0.5) * DEPTH + CENTER_Z;
      rands[k] = seeded(k * 3 + 11);
      k++;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));
  return geo;
}

function webglSupported(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export default function BackgroundStreamCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  // This component only ever renders on the client (dynamic ssr:false in
  // BackgroundStream), so capability checks can run in the initializer.
  const [enabled] = useState(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !reduced && webglSupported();
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !enabled) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return; // CSS fallback stays visible
    }

    const lowPower =
      window.innerWidth < 820 ||
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4);
    const spacing = lowPower ? 0.38 : 0.26;

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.copy(CAMERA_POS);
    camera.lookAt(LOOK_AT);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: BASE_SPEED },
        uScroll: { value: 0 },
        uScrollBoost: { value: 0 },
        uParallax: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, CENTER_Z - DEPTH / 2) },
        uMouseTrail: { value: new THREE.Vector2(0, CENTER_Z - DEPTH / 2) },
        uMouseVel: { value: 0 },
        uSize: { value: 34 },
        uPixelRatio: { value: 1 },
        uWidth: { value: 1 },
        uDepth: { value: DEPTH },
        uCenterZ: { value: CENTER_Z },
        uBronze: { value: new THREE.Color("#c99a68") },
        uSilver: { value: new THREE.Color("#d5dae1") },
        uGold: { value: new THREE.Color("#e8d18d") },
        uAccent: { value: new THREE.Color("#b5cb79") },
        uPaper: { value: new THREE.Color("#f5f3ef") },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(new THREE.BufferGeometry(), material);
    points.frustumCulled = false;
    scene.add(points);

    let planeW = 1;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const aspect = w / Math.max(1, h);
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      /* Plane width follows the aspect so ultrawide screens stay
         covered; depth is fixed world units. */
      planeW = 30 * THREE.MathUtils.clamp(aspect / 1.6, 0.9, 2.4);
      const old = points.geometry;
      points.geometry = buildGeometry(planeW, spacing);
      old.dispose();
      material.uniforms.uWidth.value = planeW;
      material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    };
    resize();

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 200);
    };
    window.addEventListener("resize", onResize);

    /* Pointer tracking on the ground plane: the NDC pointer is raycast
       onto y=0 each frame, then smoothed in world XZ with two inertia
       layers — a fast follower for the live cursor and a slow one that
       trails behind it, so sweeping the pointer drags a fading wake
       through the terrain. Pointer Events cover mouse, touch drag and
       pen with one listener. The pointer starts parked above the
       horizon (NDC y > 1) so there is no glow blob on load. */
    const pointerTarget = new THREE.Vector2(0, 1.4);
    const groundTarget = new THREE.Vector2(0, CENTER_Z - DEPTH / 2);
    const groundFast = new THREE.Vector2(0, CENTER_Z - DEPTH / 2);
    const groundTrail = new THREE.Vector2(0, CENTER_Z - DEPTH / 2);
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    let pointerVel = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        1 - (e.clientY / window.innerHeight) * 2,
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const castGround = () => {
      raycaster.setFromCamera(pointerTarget, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hit)) {
        groundTarget.set(
          THREE.MathUtils.clamp(hit.x, -planeW / 2, planeW / 2),
          THREE.MathUtils.clamp(hit.z, CENTER_Z - DEPTH / 2, CENTER_Z + DEPTH / 2),
        );
      } else {
        // Pointer above the horizon: park the influence at the far edge.
        groundTarget.set(pointerTarget.x * planeW * 0.5, CENTER_Z - DEPTH / 2);
      }
    };

    let raf = 0;
    let running = true;
    let lastScrollY = window.scrollY;
    let velocity = 0;
    let smoothScroll = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();

      const doc = document.documentElement;
      const range = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = THREE.MathUtils.clamp(window.scrollY / range, 0, 1);
      smoothScroll = THREE.MathUtils.lerp(smoothScroll, progress, 0.06);

      /* Scroll energy: fast scrolling speeds the stream, lifts the swell
         and brightens the field, then decays smoothly back to idle. */
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      velocity = THREE.MathUtils.lerp(velocity, delta, 0.1);
      const boost = Math.min(velocity * 0.02, 2.2);

      castGround();
      const prevX = groundFast.x;
      const prevZ = groundFast.y;
      groundFast.x = THREE.MathUtils.lerp(groundFast.x, groundTarget.x, 0.18);
      groundFast.y = THREE.MathUtils.lerp(groundFast.y, groundTarget.y, 0.18);
      groundTrail.x = THREE.MathUtils.lerp(groundTrail.x, groundTarget.x, 0.07);
      groundTrail.y = THREE.MathUtils.lerp(groundTrail.y, groundTarget.y, 0.07);
      const moved = Math.hypot(groundFast.x - prevX, groundFast.y - prevZ);
      pointerVel = THREE.MathUtils.lerp(
        pointerVel,
        THREE.MathUtils.clamp(moved * 1.0, 0, 1.5),
        0.12,
      );

      material.uniforms.uTime.value = t;
      material.uniforms.uScroll.value = smoothScroll;
      material.uniforms.uScrollBoost.value = boost;
      material.uniforms.uParallax.value = smoothScroll * 2.4;
      material.uniforms.uSpeed.value = BASE_SPEED * (1 + boost * 0.9);
      material.uniforms.uMouseVel.value = pointerVel;
      (material.uniforms.uMouse.value as THREE.Vector2).copy(groundFast);
      (material.uniforms.uMouseTrail.value as THREE.Vector2).copy(groundTrail);

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        clock.getDelta();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      running = false;
      cancelAnimationFrame(raf);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      points.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={hostRef} className="bg-stream-canvas" />;
}
