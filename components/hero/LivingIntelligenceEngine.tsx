"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const EngineScene = dynamic(() => import("./EngineScene"), { ssr: false });

const POSTER = "/living-intelligence-poster.svg";

function Poster() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="engine-poster"
      src={POSTER}
      alt=""
      aria-hidden="true"
      width={1200}
      height={650}
      loading="eager"
      decoding="async"
    />
  );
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

export function LivingIntelligenceEngine() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  // This component only ever renders on the client (dynamic ssr:false in Hero),
  // so capability checks can run in the state initializer.
  const [mode] = useState<"poster" | "scene">(() => {
    if (typeof window === "undefined") return "poster";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return reduced || !webglSupported() ? "poster" : "scene";
  });
  const [active, setActive] = useState(false);
  const [particleCount] = useState(() => {
    if (typeof window === "undefined") return 1200;
    const lowPower =
      window.innerWidth < 820 ||
      (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4);
    return lowPower ? 450 : 1200;
  });

  useEffect(() => {
    const el = frameRef.current;
    if (!el || mode !== "scene") return;
    const io = new IntersectionObserver(
      (entries) => setActive(entries[0]?.isIntersecting ?? false),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  return (
    <div
      ref={frameRef}
      className="hero-engine"
      role="img"
      aria-label="Living Intelligence Engine: Bronze, Silver and Gold data layers feeding a rotating neural inference core"
    >
      {mode === "scene" ? (
        <EngineScene active={active} particleCount={particleCount} />
      ) : (
        <Poster />
      )}
    </div>
  );
}
