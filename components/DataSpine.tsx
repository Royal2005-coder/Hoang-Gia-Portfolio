"use client";

import { useEffect, useRef, useState } from "react";

/* Data spine: a vertical hairline at the left edge carrying the data
   flow through every section. The fill tracks scroll progress and
   gradients Bronze → Silver → Gold → Accent, in sync with the
   background stream; packets travel down continuously and section
   markers light up as the flow reaches them. */

const SECTION_IDS = [
  "top",
  "showcase",
  "work",
  "architecture",
  "platform",
  "grafana",
  "experience",
  "honors",
  "about",
  "contact",
];

type Marker = { id: string; frac: number };

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function measure(): Marker[] {
  const vh = window.innerHeight;
  const range = Math.max(1, document.documentElement.scrollHeight - vh);
  const out: Marker[] = [];
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const frac = clamp01((top + el.offsetHeight / 2 - vh / 2) / range);
    out.push({ id, frac });
  }
  return out;
}

export function DataSpine() {
  const [markers, setMarkers] = useState<Marker[]>([]);
  const markersRef = useRef<Marker[]>([]);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const apply = () => {
      const next = measure();
      markersRef.current = next;
      setMarkers(next);
    };
    apply();
    const late = window.setTimeout(apply, 1200);
    window.addEventListener("load", apply);
    window.addEventListener("resize", apply);

    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const range = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = clamp01(window.scrollY / range);
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${p})`;
      }
      markersRef.current.forEach((m, i) => {
        const el = markerRefs.current[i];
        if (el) el.classList.toggle("active", p >= m.frac - 0.002);
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.clearTimeout(late);
      cancelAnimationFrame(raf);
      window.removeEventListener("load", apply);
      window.removeEventListener("resize", apply);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="data-spine" aria-hidden="true">
      <div className="spine-track">
        <div ref={fillRef} className="spine-fill" />
        <span className="spine-packet" style={{ animationDelay: "0s" }} />
        <span className="spine-packet" style={{ animationDelay: "2.3s" }} />
        <span className="spine-packet" style={{ animationDelay: "4.6s" }} />
        {markers.map((m, i) => (
          <span
            key={m.id}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
            className="spine-marker"
            style={{ top: `${m.frac * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}
