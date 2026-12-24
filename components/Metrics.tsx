"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { metrics } from "@/content/data";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function formatValue(value: number, decimals: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function Metrics() {
  const ref = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const counters = gsap.utils.toArray<HTMLElement>("[data-count-to]");
      counters.forEach((el) => {
        const target = Number(el.dataset.countTo);
        const decimals = Number(el.dataset.decimals ?? 0);
        const suffix = el.dataset.suffix ?? "";
        const state = { value: 0 };
        gsap.to(state, {
          value: target,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => {
            el.textContent = `${formatValue(state.value, decimals)}${suffix}`;
          },
          onComplete: () => {
            el.textContent = `${formatValue(target, decimals)}${suffix}`;
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section className="metrics" ref={ref} aria-label="Key numbers">
      <div className="wrap">
        <ul className="metrics-grid">
          {metrics.map((metric) => (
            <li className="metric" key={metric.label}>
              <span
                className="metric-value"
                data-count-to={metric.countTo}
                data-decimals={metric.decimals ?? 0}
                data-suffix={metric.suffix ?? ""}
              >
                {metric.value}
              </span>
              <span className="metric-label">{metric.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
