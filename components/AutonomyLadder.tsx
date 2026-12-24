"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { autonomyLadder } from "@/content/data";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * TonomyX autonomy ladder: L1 suggest → L2 draft & approve → L3 act & sample
 * → hard_stop. Steps rise left to right; the stop is a wall, not a step.
 */
export function AutonomyLadder() {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "[data-ladder-step]",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.14,
          scrollTrigger: { trigger: el, start: "top 84%", once: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div className="ladder" ref={ref} role="img" aria-label="Autonomy ladder: L1 suggest, L2 draft and approve, L3 act and sample, hard stop for money and people decisions">
      {autonomyLadder.map((step, i) => (
        <div
          key={step.level}
          data-ladder-step
          className={`ladder-step${step.level === "STOP" ? " ladder-step-stop" : ""}`}
          style={{ ["--step-h" as string]: `${64 + i * 28}px` }}
        >
          <div className="ladder-bar" aria-hidden="true" />
          <div className="ladder-level">{step.level}</div>
          <div className="ladder-label">{step.label}</div>
          <p className="ladder-body">{step.body}</p>
        </div>
      ))}
    </div>
  );
}
