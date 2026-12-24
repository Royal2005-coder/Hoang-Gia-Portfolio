"use client";

import { useEffect, useRef, useState } from "react";

/* Attention-arc motif for the full-page background: a handful of faint
   curved links drifting between points in the data stream, echoing how
   attention connects tokens. Colour follows the same scroll journey as
   the WebGL stream (Bronze → Silver → Gold → Accent). Decorative only;
   renders nothing under reduced motion. */

type RGB = [number, number, number];

const STOPS: { at: number; rgb: RGB }[] = [
  { at: 0, rgb: [184, 135, 92] }, // bronze
  { at: 0.45, rgb: [195, 200, 207] }, // silver
  { at: 0.75, rgb: [217, 194, 122] }, // gold
  { at: 1, rgb: [181, 203, 121] }, // accent
];

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function journeyColor(s: number): RGB {
  let c: RGB = [...STOPS[0].rgb];
  for (let i = 1; i < STOPS.length; i++) {
    const f = smoothstep(STOPS[i - 1].at, STOPS[i].at, s);
    c = [
      c[0] + (STOPS[i].rgb[0] - c[0]) * f,
      c[1] + (STOPS[i].rgb[1] - c[1]) * f,
      c[2] + (STOPS[i].rgb[2] - c[2]) * f,
    ];
  }
  return c;
}

function rand(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Arc = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  phaseA: number;
  phaseB: number;
  drift: number;
  curve: number;
  speed: number;
  pulseOff: number;
};

function buildArcs(count: number): Arc[] {
  /* v10: arcs are biased to the lower two-thirds of the screen so they
     drift over the perspective terrain instead of floating in the dark
     sky above the horizon. */
  return Array.from({ length: count }, (_, i) => ({
    ax: 0.06 + rand(i * 7 + 1) * 0.88,
    ay: 0.3 + rand(i * 7 + 2) * 0.64,
    bx: 0.06 + rand(i * 7 + 3) * 0.88,
    by: 0.3 + rand(i * 7 + 4) * 0.64,
    phaseA: rand(i * 7 + 5) * Math.PI * 2,
    phaseB: rand(i * 7 + 6) * Math.PI * 2,
    drift: 0.015 + rand(i * 7 + 7) * 0.03,
    curve: (rand(i * 11 + 3) - 0.5) * 0.5,
    speed: 0.6 + rand(i * 13 + 5) * 0.8,
    pulseOff: rand(i * 17 + 9),
  }));
}

export default function BackgroundArcsCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  // Only ever rendered client-side (dynamic ssr:false in BackgroundStream),
  // so the capability check can run in the initializer — same pattern as
  // BackgroundStreamCanvas.
  const [enabled] = useState(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !enabled) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    host.appendChild(canvas);

    const lowPower = window.innerWidth < 820;
    const arcs = buildArcs(lowPower ? 6 : 9);

    let w = 1;
    let h = 1;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 200);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    let running = true;
    let smoothScroll = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const t = (now - start) / 1000;

      const doc = document.documentElement;
      const range = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / range));
      smoothScroll += (progress - smoothScroll) * 0.05;
      const [r, g, b] = journeyColor(smoothScroll);

      ctx.clearRect(0, 0, w, h);
      for (const arc of arcs) {
        const ax = (arc.ax + Math.sin(t * 0.07 * arc.speed + arc.phaseA) * arc.drift) * w;
        const ay = (arc.ay + Math.cos(t * 0.06 * arc.speed + arc.phaseA) * arc.drift) * h;
        const bx = (arc.bx + Math.cos(t * 0.05 * arc.speed + arc.phaseB) * arc.drift) * w;
        const by = (arc.by + Math.sin(t * 0.08 * arc.speed + arc.phaseB) * arc.drift) * h;
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.max(1, Math.hypot(dx, dy));
        const cx = mx + (-dy / len) * len * arc.curve;
        const cy = my + (dx / len) * len * arc.curve;

        ctx.strokeStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.14)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(cx, cy, bx, by);
        ctx.stroke();

        /* Endpoint nodes. */
        ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.24)`;
        ctx.beginPath();
        ctx.arc(ax, ay, 1.6, 0, Math.PI * 2);
        ctx.arc(bx, by, 1.6, 0, Math.PI * 2);
        ctx.fill();

        /* Pulse travelling along the arc. */
        const s = (t * 0.045 * arc.speed + arc.pulseOff) % 1;
        const u = 1 - s;
        const px = u * u * ax + 2 * u * s * cx + s * s * bx;
        const py = u * u * ay + 2 * u * s * cy + s * s * by;
        const fade = Math.sin(s * Math.PI);
        ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${0.48 * fade})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(tick);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.remove();
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={hostRef} className="bg-stream-arcs" />;
}
