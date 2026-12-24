"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ProjectVisualKind } from "@/content/data";

/* Project diagrams (v9) — one small animated system diagram per Selected
   Work project, drawn as inline SVG in the site's hairline + mono-label
   language. Motion is CSS keyframes only (dash flow, grow, pulse, draw);
   animations run solely while the figure is on screen (`.is-live`) and
   freeze to a complete static diagram under prefers-reduced-motion.
   Every label and figure comes from the project copy in content/data.ts;
   bar widths and gauge positions are illustrative shape, not new data. */

const CAPTIONS: Record<ProjectVisualKind, { title: string; label: string }> = {
  skyops: {
    title: "Kimball star schema · dbt + DuckDB",
    label:
      "Diagram: DimAirport, DimDate, DimAirline and DimAircraft feeding FactFlight and FactDelay, served to Power BI and ML delay prediction. validate_handoff.py proves 0 data drift across 8 marts.",
  },
  formailab: {
    title: "Adaptive Engine v2.0 · LimeScript AST",
    label:
      "Diagram: an adaptive question tree — each answer branches to the next question, and the path is scored by the LimeScript AST engine. 120+ question test bank.",
  },
  hr: {
    title: "Attrition pipeline · RF + drift monitoring",
    label:
      "Diagram: employee features flow into a Random Forest model served by FastAPI, producing an attrition risk score at 85.2% model accuracy, with PSI and KS-test drift monitoring underneath.",
  },
  medallion: {
    title: "Medallion warehouse · schema tests per layer",
    label:
      "Diagram: Bronze, Silver and Gold layers on Parquet, each passing dbt schema tests, with a Streamlit dashboard and ML risk scoring on the Gold layer.",
  },
  social: {
    title: "Social listening · PhoBERT NLP",
    label:
      "Diagram: TikTok and Facebook records from Phúc Long, Highlands and Katinat are cleaned to ML-ready Grade A+, classified by PhoBERT sentiment — 28,218 records, 0 integrity errors.",
  },
  harness: {
    title: "Engineering harness · adversarial loop",
    label:
      "Diagram: the Oh My Anti loop — plan, build, Elephant-Goldfish adversarial review, fix — cycling continuously on Harness squared and Spec Kit.",
  },
  humanoid: {
    title: "Walker S2 · Isaac Sim 5.1",
    label:
      "Diagram: the Walker S2 humanoid in NVIDIA Isaac Sim 5.1, joint and sensor nodes pulsing through a gait cycle. PM and integration role.",
  },
};

/* Count-up for SVG <text>: final value is rendered server-side (visible
   without JS); when the figure first becomes live it counts from zero.
   Reduced motion jumps straight to the final value. */
function useCountUp(target: number, decimals: number, active: boolean) {
  const ref = useRef<SVGTextElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    const format = (v: number) =>
      v.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = format(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const duration = 1600;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, target, decimals]);
  return ref;
}

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

/* ---------- 02 · SkyOps — Kimball star schema ---------- */

function SkyOpsVisual() {
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      <text x="280" y="30" textAnchor="middle" className="pv-label">
        3M US FLIGHT RECORDS · 2019–2023
      </text>

      {/* dimensions */}
      <g>
        <rect x="40" y="58" width="124" height="34" className="pv-box" />
        <text x="102" y="79" textAnchor="middle" className="pv-label-strong">DimAirport</text>
        <rect x="396" y="58" width="124" height="34" className="pv-box" />
        <text x="458" y="79" textAnchor="middle" className="pv-label-strong">DimDate</text>
        <rect x="40" y="238" width="124" height="34" className="pv-box" />
        <text x="102" y="259" textAnchor="middle" className="pv-label-strong">DimAirline</text>
        <rect x="396" y="238" width="124" height="34" className="pv-box" />
        <text x="458" y="259" textAnchor="middle" className="pv-label-strong">DimAircraft</text>
      </g>

      {/* joins: dims → facts */}
      <path d="M164 75 L215 132" className="pv-line pv-flow" />
      <path d="M396 75 L345 132" className="pv-line pv-flow" style={delay(0.3)} />
      <path d="M164 255 L215 198" className="pv-line pv-flow" style={delay(0.6)} />
      <path d="M396 255 L345 198" className="pv-line pv-flow" style={delay(0.9)} />
      <path d="M164 92 L215 205" className="pv-line pv-line-faint" />
      <path d="M396 92 L345 205" className="pv-line pv-line-faint" />

      {/* facts */}
      <rect x="215" y="118" width="130" height="42" className="pv-box pv-box-accent" />
      <text x="280" y="137" textAnchor="middle" className="pv-label-strong">FactFlight</text>
      <text x="280" y="152" textAnchor="middle" className="pv-label">FACT · GRAIN: FLIGHT</text>
      <rect x="215" y="178" width="130" height="42" className="pv-box pv-box-accent" />
      <text x="280" y="197" textAnchor="middle" className="pv-label-strong">FactDelay</text>
      <text x="280" y="212" textAnchor="middle" className="pv-label">FACT · DELAY MINUTES</text>

      {/* serving */}
      <path d="M280 220 L280 272" className="pv-line pv-flow" style={delay(0.2)} />
      <path d="M274 264 L280 274 L286 264" className="pv-line pv-line-accent" />
      <rect x="168" y="274" width="224" height="32" className="pv-box" />
      <text x="280" y="294" textAnchor="middle" className="pv-label-strong">
        Power BI · ML delay prediction
      </text>

      <text x="40" y="326" className="pv-label pv-label-accent">
        validate_handoff.py → 0 drift · 8 marts
      </text>
      <text x="520" y="326" textAnchor="end" className="pv-label">
        K3s · Flux CD
      </text>
    </svg>
  );
}

/* ---------- 04 · FormaiLab — adaptive question tree ---------- */

function FormaiLabVisual() {
  const node = (x: number, y: number, label: string, active = false, d = 0) => (
    <g key={label}>
      <circle cx={x} cy={y} r="17" className={active ? "pv-node pv-node-accent" : "pv-node"} />
      <text x={x} y={y + 4} textAnchor="middle" className="pv-label-strong">{label}</text>
      {active && <circle cx={x} cy={y} r="17" className="pv-node-ring" style={delay(d)} />}
    </g>
  );
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      <text x="40" y="30" className="pv-label">120+ QUESTION TEST BANK</text>
      <text x="520" y="30" textAnchor="end" className="pv-label">NEXT QUESTION = f(ANSWER)</text>

      {/* branches */}
      <path d="M280 59 L186 100" className="pv-line pv-flow" />
      <path d="M280 59 L374 100" className="pv-line pv-line-faint" />
      <path d="M186 129 L126 168" className="pv-line pv-line-faint" />
      <path d="M186 129 L246 168" className="pv-line pv-flow" style={delay(0.4)} />
      <path d="M374 129 L314 168" className="pv-line pv-line-faint" />
      <path d="M374 129 L434 168" className="pv-line pv-line-faint" />
      <path d="M246 197 L246 252" className="pv-line pv-flow" style={delay(0.8)} />
      <text x="222" y="76" className="pv-label pv-label-accent">yes</text>
      <text x="330" y="76" className="pv-label">no</text>

      {node(280, 42, "Q1", true, 0)}
      {node(186, 112, "Q2", true, 0.8)}
      {node(374, 112, "Q3")}
      {node(126, 180, "Q4")}
      {node(246, 180, "Q5", true, 1.6)}
      {node(314, 180, "Q6")}
      {node(434, 180, "Q7")}

      {/* scoring */}
      <rect x="166" y="252" width="228" height="46" className="pv-box pv-box-accent" />
      <text x="280" y="272" textAnchor="middle" className="pv-label-strong">LimeScript AST scoring</text>
      <text x="280" y="288" textAnchor="middle" className="pv-label">score = Σ wᵢ · aᵢ</text>
      <rect x="396" y="262" width="86" height="6" className="pv-bar-track" />
      <rect x="396" y="262" width="64" height="6" className="pv-bar pv-grow" style={delay(1.2)} />
      <text x="396" y="284" className="pv-label pv-label-accent">PATH SCORE</text>
    </svg>
  );
}

/* ---------- 05 · HR Analytics — RF pipeline + gauge ---------- */

function HrVisual({ active }: { active: boolean }) {
  const accuracyRef = useCountUp(85.2, 1, active);
  const features: [string, number][] = [
    ["tenure", 96],
    ["overtime", 58],
    ["engagement", 112],
    ["compensation", 74],
  ];
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      {/* features */}
      <text x="40" y="52" className="pv-label">FEATURE STORE · MinIO S3</text>
      {features.map(([name, w], i) => (
        <g key={name}>
          <text x="40" y={86 + i * 36} className="pv-label-strong">{name}</text>
          <rect x="40" y={94 + i * 36} width="130" height="6" className="pv-bar-track" />
          <rect
            x="40"
            y={94 + i * 36}
            width={w}
            height="6"
            className="pv-bar pv-grow"
            style={delay(0.15 * i)}
          />
        </g>
      ))}

      {/* model */}
      <path d="M176 150 L212 150" className="pv-line pv-flow" />
      <rect x="212" y="98" width="128" height="104" className="pv-box pv-box-accent" />
      <text x="276" y="124" textAnchor="middle" className="pv-label-strong">Random Forest</text>
      <g className="pv-tree">
        <circle cx="252" cy="142" r="3.5" className="pv-dot" />
        <circle cx="240" cy="160" r="3" className="pv-dot pv-dot-dim" />
        <circle cx="264" cy="160" r="3" className="pv-dot pv-dot-dim" />
        <path d="M252 145 L241 157 M252 145 L263 157" className="pv-line" />
        <circle cx="300" cy="142" r="3.5" className="pv-dot" style={delay(0.5)} />
        <circle cx="288" cy="160" r="3" className="pv-dot pv-dot-dim" />
        <circle cx="312" cy="160" r="3" className="pv-dot pv-dot-dim" />
        <path d="M300 145 L289 157 M300 145 L311 157" className="pv-line" />
      </g>
      <text x="276" y="190" textAnchor="middle" className="pv-label">FastAPI · K3s</text>

      {/* gauge */}
      <path d="M340 150 L380 150" className="pv-line pv-flow" style={delay(0.3)} />
      <path d="M396 168 A52 52 0 0 1 500 168" className="pv-gauge-track" />
      <path d="M396 168 A52 52 0 0 1 500 168" className="pv-gauge-arc" pathLength={100} />
      <g className="pv-needle" style={{ transformOrigin: "448px 168px" }}>
        <line x1="448" y1="168" x2="448" y2="126" className="pv-needle-line" />
      </g>
      <circle cx="448" cy="168" r="4" className="pv-dot" />
      <text x="448" y="196" textAnchor="middle" className="pv-value">
        <tspan ref={accuracyRef}>85.2</tspan>
        <tspan>%</tspan>
      </text>
      <text x="448" y="214" textAnchor="middle" className="pv-label">MODEL ACCURACY</text>
      <text x="448" y="230" textAnchor="middle" className="pv-label">SUB-100MS SERVING</text>

      {/* drift strip */}
      <text x="40" y="278" className="pv-label">DRIFT · PSI / KS-TEST</text>
      <line x1="40" y1="292" x2="520" y2="292" className="pv-line pv-line-dashed" />
      <text x="520" y="286" textAnchor="end" className="pv-label">THRESHOLD</text>
      <polyline
        points="40,308 110,300 180,312 250,302 320,310 390,300 460,308 520,302"
        className="pv-spark"
        pathLength={100}
      />
      <circle cx="520" cy="302" r="3.5" className="pv-dot" style={delay(0.4)} />
    </svg>
  );
}

/* ---------- 06 · Medallion warehouse — layers + schema tests ---------- */

function MedallionVisual() {
  const layers = [
    { name: "BRONZE", sub: "raw · Parquet", y: 52, cls: "pv-slab-bronze" },
    { name: "SILVER", sub: "dbt modelled · tested", y: 140, cls: "pv-slab-silver" },
    { name: "GOLD", sub: "served marts", y: 228, cls: "pv-slab-gold" },
  ];
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      {layers.map((layer, i) => (
        <g key={layer.name}>
          <rect x="48" y={layer.y} width="288" height="56" className={`pv-slab ${layer.cls}`} />
          <text x="68" y={layer.y + 26} className="pv-label-strong">{layer.name}</text>
          <text x="68" y={layer.y + 44} className="pv-label">{layer.sub}</text>
          {/* schema-test check */}
          <circle cx="316" cy={layer.y + 28} r="11" className="pv-check-ring" />
          <path
            d={`M310 ${layer.y + 28} L314.5 ${layer.y + 33} L322 ${layer.y + 23}`}
            className="pv-check"
            pathLength={1}
            style={delay(0.5 + i * 0.7)}
          />
          {i < 2 && (
            <>
              <path d={`M192 ${layer.y + 56} L192 ${layer.y + 84}`} className="pv-line pv-flow" style={delay(i * 0.4)} />
              <path d={`M186 ${layer.y + 78} L192 ${layer.y + 86} L198 ${layer.y + 78}`} className="pv-line pv-line-accent" />
            </>
          )}
        </g>
      ))}
      <text x="348" y="84" className="pv-label">SCHEMA TESTS</text>
      <text x="348" y="100" className="pv-label">AT EVERY LAYER</text>

      {/* outputs */}
      <path d="M336 172 L388 172" className="pv-line pv-flow" style={delay(0.2)} />
      <rect x="388" y="140" width="132" height="64" className="pv-box" />
      <text x="454" y="160" textAnchor="middle" className="pv-label-strong">Streamlit</text>
      <g>
        <rect x="412" y="176" width="12" height="16" className="pv-bar pv-grow-y" style={delay(0.3)} />
        <rect x="432" y="168" width="12" height="24" className="pv-bar pv-grow-y" style={delay(0.5)} />
        <rect x="452" y="172" width="12" height="20" className="pv-bar pv-grow-y" style={delay(0.7)} />
        <rect x="472" y="164" width="12" height="28" className="pv-bar pv-grow-y" style={delay(0.9)} />
      </g>
      <path d="M336 256 L388 256" className="pv-line pv-flow" style={delay(0.6)} />
      <rect x="388" y="230" width="132" height="52" className="pv-box pv-box-accent" />
      <text x="454" y="252" textAnchor="middle" className="pv-label-strong">ML risk scoring</text>
      <text x="454" y="268" textAnchor="middle" className="pv-label">ON GOLD</text>

      <text x="48" y="322" className="pv-label pv-label-accent">THREE LAYERS · SCHEMA-TESTED END TO END</text>
    </svg>
  );
}

/* ---------- 07 · Social Listening — sources → PhoBERT → sentiment ---------- */

function SocialVisual({ active }: { active: boolean }) {
  const recordsRef = useCountUp(28218, 0, active);
  const sentiments: [string, number][] = [
    ["POSITIVE", 92],
    ["NEUTRAL", 54],
    ["NEGATIVE", 30],
  ];
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      {/* sources */}
      <rect x="40" y="66" width="104" height="36" className="pv-box" />
      <text x="92" y="89" textAnchor="middle" className="pv-label-strong">TikTok</text>
      <rect x="40" y="150" width="104" height="36" className="pv-box" />
      <text x="92" y="173" textAnchor="middle" className="pv-label-strong">Facebook</text>
      <text x="40" y="216" className="pv-label">PHÚC LONG · HIGHLANDS</text>
      <text x="40" y="232" className="pv-label">KATINAT — 3 COMPETITORS</text>

      <path d="M144 84 L196 116" className="pv-line pv-flow" />
      <path d="M144 168 L196 140" className="pv-line pv-flow" style={delay(0.4)} />

      {/* clean */}
      <rect x="196" y="104" width="104" height="48" className="pv-box" />
      <text x="248" y="126" textAnchor="middle" className="pv-label-strong">Clean</text>
      <text x="248" y="142" textAnchor="middle" className="pv-label">GRADE A+</text>

      <path d="M300 128 L340 128" className="pv-line pv-flow" style={delay(0.2)} />

      {/* PhoBERT */}
      <rect x="340" y="104" width="96" height="48" className="pv-box pv-box-accent" />
      <text x="388" y="126" textAnchor="middle" className="pv-label-strong">PhoBERT</text>
      <text x="388" y="142" textAnchor="middle" className="pv-label">SENTIMENT</text>

      <path d="M436 128 L452 128" className="pv-line pv-flow" style={delay(0.5)} />

      {/* sentiment bars */}
      {sentiments.map(([name, w], i) => (
        <g key={name}>
          <text x="452" y={92 + i * 36} className="pv-label">{name}</text>
          <rect x="452" y={98 + i * 36} width="92" height="6" className="pv-bar-track" />
          <rect x="452" y={98 + i * 36} width={w} height="6" className="pv-bar pv-grow" style={delay(0.2 + i * 0.2)} />
        </g>
      ))}

      {/* counter */}
      <line x1="40" y1="258" x2="520" y2="258" className="pv-line" />
      <text x="40" y="302" className="pv-value pv-value-lg">
        <tspan ref={recordsRef}>28,218</tspan>
      </text>
      <text x="40" y="324" className="pv-label">RECORDS · 0 INTEGRITY ERRORS</text>
      <text x="520" y="302" textAnchor="end" className="pv-label">ML-READY</text>
      <text x="520" y="324" textAnchor="end" className="pv-label pv-label-accent">DATA QUALITY ✓</text>
    </svg>
  );
}

/* ---------- 08 · Oh My Anti — adversarial loop ---------- */

function HarnessVisual() {
  const steps = [
    { name: "PLAN", x: 280, y: 62 },
    { name: "BUILD", x: 408, y: 170 },
    { name: "FIX", x: 280, y: 278 },
    { name: "ADVERSARIAL REVIEW", x: 152, y: 170 },
  ];
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      <circle cx="280" cy="170" r="104" className="pv-loop-track" />
      <circle cx="280" cy="170" r="104" className="pv-loop-ring" pathLength={100} />

      {/* direction ticks */}
      <path d="M372 104 L384 96 L380 110" className="pv-line pv-line-accent" />
      <path d="M188 236 L176 244 L180 230" className="pv-line pv-line-accent" />

      {steps.map((step, i) => (
        <g key={step.name}>
          <circle
            cx={step.x}
            cy={step.y}
            r="7"
            className={step.name === "ADVERSARIAL REVIEW" ? "pv-dot" : "pv-dot pv-dot-dim"}
            style={delay(i * 1.1)}
          />
          <text
            x={step.x}
            y={step.name === "PLAN" ? step.y - 20 : step.name === "FIX" ? step.y + 30 : step.y + 4}
            textAnchor={step.name === "BUILD" ? "start" : step.name === "ADVERSARIAL REVIEW" ? "end" : "middle"}
            dx={step.name === "BUILD" ? 16 : step.name === "ADVERSARIAL REVIEW" ? -16 : 0}
            className={step.name === "ADVERSARIAL REVIEW" ? "pv-label-strong pv-label-accent" : "pv-label-strong"}
          >
            {step.name}
          </text>
        </g>
      ))}

      <text x="280" y="158" textAnchor="middle" className="pv-label-strong">Harness²</text>
      <text x="280" y="176" textAnchor="middle" className="pv-label">SPEC KIT</text>
      <text x="280" y="192" textAnchor="middle" className="pv-label">ELEPHANT–GOLDFISH</text>

      <text x="280" y="326" textAnchor="middle" className="pv-label pv-label-accent">
        ADVERSARIAL REVIEW BUILT INTO THE LOOP
      </text>
    </svg>
  );
}

/* ---------- 09 · HRC2026 — Walker S2 humanoid ---------- */

function HumanoidVisual() {
  const joints: [number, number, number][] = [
    // x, y, delay
    [280, 92, 0], // neck
    [252, 108, 0.3], [308, 108, 0.3], // shoulders
    [238, 140, 0.6], [322, 140, 0.6], // elbows
    [232, 172, 0.9], [328, 172, 0.9], // wrists
    [262, 168, 1.2], [298, 168, 1.2], // hips
    [252, 216, 1.5], [308, 216, 1.5], // knees
    [248, 262, 1.8], [312, 262, 1.8], // ankles
  ];
  return (
    <svg viewBox="0 0 560 340" className="pv-svg" aria-hidden="true">
      {/* viewport frame */}
      <rect x="150" y="24" width="260" height="268" className="pv-viewport" />
      <path d="M150 44 L150 24 L170 24 M390 24 L410 24 L410 44 M410 272 L410 292 L390 292 M170 292 L150 292 L150 272" className="pv-line pv-line-accent" />
      <text x="162" y="44" className="pv-label">ISAAC SIM 5.1</text>
      <text x="398" y="44" textAnchor="end" className="pv-label pv-label-accent">● REC</text>

      {/* skeleton */}
      <g className="pv-skeleton">
        <circle cx="280" cy="70" r="15" className="pv-head" />
        <path d="M280 85 L280 168" />
        <path d="M252 108 L308 108" />
        <path d="M252 108 L238 140 L232 172" />
        <path d="M308 108 L322 140 L328 172" />
        <path d="M262 168 L298 168" />
        <path d="M262 168 L252 216 L248 262" />
        <path d="M298 168 L308 216 L312 262" />
      </g>
      {joints.map(([x, y, d], i) => (
        <circle key={i} cx={x} cy={y} r="4" className="pv-joint" style={delay(d)} />
      ))}

      {/* ground + sensors */}
      <line x1="168" y1="270" x2="392" y2="270" className="pv-line pv-line-strong" />
      {[196, 224, 252, 280, 308, 336, 364].map((x) => (
        <line key={x} x1={x} y1="270" x2={x - 6} y2="280" className="pv-line pv-line-faint" />
      ))}
      <circle cx="248" cy="262" r="10" className="pv-sensor" />
      <circle cx="312" cy="262" r="10" className="pv-sensor" style={delay(1.1)} />

      <text x="280" y="316" textAnchor="middle" className="pv-label-strong">Walker S2 humanoid</text>
      <text x="280" y="332" textAnchor="middle" className="pv-label">GLOBAL HUMANOID ROBOT CHALLENGE · PM + INTEGRATION</text>
    </svg>
  );
}

const VISUALS: Record<ProjectVisualKind, (props: { active: boolean }) => ReactNode> = {
  skyops: () => <SkyOpsVisual />,
  formailab: () => <FormaiLabVisual />,
  hr: HrVisual,
  medallion: () => <MedallionVisual />,
  social: SocialVisual,
  harness: () => <HarnessVisual />,
  humanoid: () => <HumanoidVisual />,
};

export function ProjectVisual({ kind, index }: { kind: ProjectVisualKind; index: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(false);
  const caption = CAPTIONS[kind];
  const Visual = VISUALS[kind];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setActive(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={ref}
      className={`project-visual pv${active ? " is-live" : ""}`}
      role="img"
      aria-label={caption.label}
    >
      <figcaption className="pv-head">
        <span className="pv-title">{caption.title}</span>
        <span className="pv-fig">FIG. {index}</span>
      </figcaption>
      <Visual active={active} />
    </figure>
  );
}
