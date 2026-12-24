"use client";

import { useEffect, useRef, useState } from "react";
import type { PipelineVariant } from "@/content/data";

type HopNode = {
  id: string;
  label: string;
  sub: string;
  accent?: boolean;
};

type VariantConfig = {
  title: string;
  ariaLabel: string;
  badgeLeft: string;
  badgeRight: string;
  hops: HopNode[];
  governance: string[];
};

const CONFIGS: Record<PipelineVariant, VariantConfig> = {
  lakehouse: {
    title: "5-Hop Streaming Lakehouse · Avro + Iceberg",
    ariaLabel:
      "Architecture diagram: Next.js Edge Telemetry feeds Strimzi Kafka 4.1.0 and Schema Registry 7.9.6 into Apache Iceberg on Garage S3, queried by Trino and 24 dbt Gold models for Apache Superset 5.0 with k >= 10 anonymity.",
    badgeLeft: "39 JSON SCHEMA 2020-12 CONTRACTS",
    badgeRight: "k >= 10 DECREE 13 ANONYMITY",
    hops: [
      { id: "edge", label: "Next.js Edge", sub: "/_e/batch · /_t/e" },
      { id: "kafka", label: "Strimzi Kafka", sub: "4.1.0 · Registry 7.9.6" },
      { id: "iceberg", label: "Apache Iceberg", sub: "KafkaConnect · Garage S3" },
      { id: "trino", label: "Trino + dbt", sub: "24 Gold models · 30m" },
      { id: "superset", label: "Superset 5.0", sub: "3-tab Flagship RBAC", accent: true },
    ],
    governance: [
      "additionalProperties: false",
      "truncated /24 & /48 IP",
      "SHA-256 PII hashes",
    ],
  },
  attribution: {
    title: "Edge Attribution, PoW Gate & 148-Campaign CRM",
    ariaLabel:
      "Architecture diagram: Edge UTM Tracker and Dark Social detection flow through Adaptive PoW anti-bot gate and Google OAuth Verified Email Gate to immutable receipt SMTP and bidirectional Google Sheets Apps Script CRM for 148 Zero-PII campaigns.",
    badgeLeft: "148 ZERO-PII COHORT CAMPAIGNS",
    badgeRight: "337 ROSTER ENDPOINTS SANITIZED",
    hops: [
      { id: "utm", label: "UTM Edge", sub: "Dark Social · utm-tracker" },
      { id: "pow", label: "Adaptive PoW", sub: "Anti-bot · OAuth Gate" },
      { id: "receipt", label: "Receipt + SMTP", sub: "Immutable · Stalwart/SES" },
      { id: "builder", label: "UTM Builder v2", sub: "148 Zero-PII cohorts" },
      { id: "crm", label: "Apps Script CRM", sub: "Bidirectional Sheet sync", accent: true },
    ],
    governance: [
      "Google OAuth Verified Gate",
      "Zero PII exposure",
      "Read-only audit trail",
    ],
  },
  sbook: {
    title: "SBook BYTEA Watermark & 30s K3s Telemetry Sync",
    ariaLabel:
      "Architecture diagram: PostgreSQL BYTEA stores 160 WebP pages across 16 chapters with Pillow diagonal watermark and Canvas createImageBitmap rendering, emitting 4 Zero-PII Kafka contracts into 6 dbt Gold marts and a 30s K3s worker.",
    badgeLeft: "16 CHAPTERS · 160 WEBP PAGES",
    badgeRight: "30S K3S WORKER · PG_ADVISORY_LOCK",
    hops: [
      { id: "pg", label: "PostgreSQL", sub: "sbook_page_blob BYTEA" },
      { id: "drm", label: "Pillow + Canvas", sub: "Diagonal mark · 0 text" },
      { id: "kafka", label: "4 Kafka Contracts", sub: "Zero-PII behavioral" },
      { id: "dbt", label: "6 dbt Gold Marts", sub: "speed_skim · risk_score" },
      { id: "worker", label: "30s K3s Worker", sub: "5-tab · 23-col live sync", accent: true },
    ],
    governance: [
      "Short DB tx before HTTP I/O",
      "Per-sheet write fences",
      "CSS blur curtain",
    ],
  },
};

export function PipelineDiagram({
  variant,
  index,
}: {
  variant: PipelineVariant;
  index: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(false);
  const cfg = CONFIGS[variant];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setActive(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 5 boxes across viewBox 620x320
  const boxW = 104;
  const boxH = 68;
  const startX = 16;
  const gap = 17;
  const yBox = 104;

  return (
    <figure
      ref={ref}
      className={`project-visual pv${active ? " is-live" : ""}`}
      role="img"
      aria-label={cfg.ariaLabel}
    >
      <figcaption className="pv-head">
        <span className="pv-title">{cfg.title}</span>
        <span className="pv-fig">FIG. {index}</span>
      </figcaption>

      <svg viewBox="0 0 620 290" className="pv-svg" aria-hidden="true">
        <text x="16" y="28" className="pv-label pv-label-accent">
          {cfg.badgeLeft}
        </text>
        <text x="604" y="28" textAnchor="end" className="pv-label">
          {cfg.badgeRight}
        </text>

        <line x1="16" y1="46" x2="604" y2="46" className="pv-line pv-line-faint" />

        {cfg.hops.map((hop, i) => {
          const x = startX + i * (boxW + gap);
          const cx = x + boxW / 2;
          const cy = yBox + boxH / 2;
          return (
            <g key={hop.id}>
              {i < cfg.hops.length - 1 && (
                <>
                  <path
                    d={`M ${x + boxW} ${cy} L ${x + boxW + gap} ${cy}`}
                    className="pv-line pv-flow"
                    style={{ animationDelay: `${i * 0.25}s` }}
                  />
                  <circle cx={x + boxW + gap / 2} cy={cy} r="2.5" className="pv-dot" />
                </>
              )}
              <rect
                x={x}
                y={yBox}
                width={boxW}
                height={boxH}
                rx="2"
                className={hop.accent ? "pv-box pv-box-accent" : "pv-box"}
              />
              <text
                x={cx}
                y={yBox + 28}
                textAnchor="middle"
                className={hop.accent ? "pv-label-strong pv-label-accent" : "pv-label-strong"}
              >
                {hop.label}
              </text>
              <text x={cx} y={yBox + 49} textAnchor="middle" className="pv-label-xs">
                {hop.sub}
              </text>
            </g>
          );
        })}

        {/* Governance bar */}
        <path
          d={`M ${startX + boxW / 2} ${yBox + boxH} L ${startX + boxW / 2} 214 L ${startX + 4 * (boxW + gap) + boxW / 2} 214 L ${startX + 4 * (boxW + gap) + boxW / 2} ${yBox + boxH}`}
          className="pv-line pv-line-dashed"
        />

        {cfg.governance.map((item, i) => {
          const gx = 16 + i * 198;
          return (
            <g key={item}>
              <rect x={gx} y="232" width="190" height="34" rx="2" className="pv-box" />
              <text x={gx + 95} y="253" textAnchor="middle" className="pv-label">
                {item}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
