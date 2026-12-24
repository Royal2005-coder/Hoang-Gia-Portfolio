"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { profile } from "@/content/data";

gsap.registerPlugin(useGSAP);

const LivingIntelligenceEngine = dynamic(
  () =>
    import("./hero/LivingIntelligenceEngine").then(
      (mod) => mod.LivingIntelligenceEngine,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="hero-engine" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="engine-poster"
          src="/living-intelligence-poster.svg"
          alt=""
          width={1200}
          height={650}
        />
      </div>
    ),
  },
);

export function Hero() {
  const ref = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-hero-line] span",
        { yPercent: 115 },
        { yPercent: 0, duration: 1, stagger: 0.12 },
      )
        .fromTo(
          "[data-hero-fade]",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 },
          "-=0.55",
        )
        .fromTo(
          "[data-hero-player]",
          { opacity: 0, scale: 0.985 },
          { opacity: 1, scale: 1, duration: 1.1 },
          "-=0.6",
        );
    },
    { scope: ref },
  );

  return (
    <section className="hero" id="top" ref={ref} aria-labelledby="hero-heading">
      <div className="wrap hero-inner">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker" data-hero-fade>
              {profile.role}
            </span>

            <h1 className="hero-title" id="hero-heading">
              <span className="mask-line" data-hero-line>
                <span>Engineering</span>
              </span>
              <span className="mask-line" data-hero-line>
                <span>
                  intelligent <em>systems.</em>
                </span>
              </span>
            </h1>

            <p className="hero-lead" data-hero-fade>
              Streaming lakehouses, data contracts, Text-to-SQL, and Kubernetes ML platforms by{" "}
              <strong>{profile.name}</strong>.
            </p>

            <div className="hero-actions" data-hero-fade>
              <a className="btn btn-solid" href="#work">
                See flagship work
              </a>
              <a
                className="btn btn-ghost"
                href={profile.cvDataEngineer}
                target="_blank"
                rel="noreferrer"
              >
                Download CV <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div data-hero-player className="hero-engine-slot">
            <LivingIntelligenceEngine />
          </div>
        </div>
      </div>
    </section>
  );
}
