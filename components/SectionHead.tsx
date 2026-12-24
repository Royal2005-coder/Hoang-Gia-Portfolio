"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type SectionHeadProps = {
  number: string;
  kicker: string;
  title: string;
  lead?: string;
  headingId: string;
};

/**
 * Shared section header: numbered kicker, display title, an accent rule
 * that draws itself once on entry, and an optional lead paragraph.
 */
export function SectionHead({ number, kicker, title, lead, headingId }: SectionHeadProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "[data-section-rule]",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power3.inOut",
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        },
      );
      gsap.fromTo(
        "[data-section-title]",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div className="section-head" ref={ref}>
      <span className="section-kicker">
        {number} — {kicker}
      </span>
      <h2 className="section-title" id={headingId} data-section-title>
        {title}
      </h2>
      <div className="section-rule" aria-hidden="true">
        <span data-section-rule />
      </div>
      {lead && <p className="section-lead">{lead}</p>}
    </div>
  );
}
