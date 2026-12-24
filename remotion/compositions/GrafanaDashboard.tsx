"use client";

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const BG = "#F8FAFC";
const PANEL = "#FFFFFF";
const INK = "#0F172A";
const MUTED = "#475569";
const ACCENT = "#1D4ED8";
const AMBER = "#B45309";
const ALERT = "#B91C1C";
const HAIRLINE = "rgba(15,23,42,0.14)";

const displayFont = "var(--font-display), 'Space Grotesk', sans-serif";
const bodyFont = "var(--font-body), 'Plus Jakarta Sans', sans-serif";

export const GRAFANA_DURATION = 300;

const signal = (t: number, a: number, b: number, c: number) =>
  0.5 + 0.28 * Math.sin(t * a) + 0.16 * Math.sin(t * b + 1.7) + 0.08 * Math.sin(t * c + 0.4);

type SeriesSpec = { color: string; a: number; b: number; c: number; base: number; amp: number };

const LineChart: React.FC<{
  width: number;
  height: number;
  frame: number;
  series: SeriesSpec[];
  fillFirst?: boolean;
}> = ({ width, height, frame, series, fillFirst }) => {
  const N = 64;
  const pad = 6;
  const paths = series.map((s) => {
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const t = frame * 0.32 + i * 0.55;
      const v = Math.max(0.04, Math.min(0.96, s.base + (signal(t, s.a, s.b, s.c) - 0.5) * s.amp));
      const x = pad + (i / N) * (width - pad * 2);
      const y = height - pad - v * (height - pad * 2);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  });
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1={0}
          x2={width}
          y1={height * g}
          y2={height * g}
          stroke={HAIRLINE}
          strokeWidth={1}
          strokeDasharray="3 6"
          opacity={0.7}
        />
      ))}
      {fillFirst && (
        <polygon
          points={`${pad},${height - pad} ${paths[0]} ${width - pad},${height - pad}`}
          fill={series[0].color}
          opacity={0.12}
        />
      )}
      {paths.map((d, i) => (
        <polyline
          key={i}
          points={d}
          fill="none"
          stroke={series[i].color}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

const Bars: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const N = 18;
  const bw = width / N;
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {Array.from({ length: N }, (_, i) => {
        const t = frame * 0.2 + i * 1.3;
        const v = Math.max(0.06, Math.min(0.95, 0.3 + (signal(t, 0.9, 2.1, 3.7) - 0.5) * 0.9));
        const h = v * (height - 12);
        const hot = v > 0.72;
        return (
          <rect
            key={i}
            x={i * bw + 3}
            y={height - h}
            width={bw - 6}
            height={h}
            fill={hot ? ALERT : ACCENT}
            opacity={hot ? 0.85 : 0.6}
          />
        );
      })}
    </svg>
  );
};

const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  delay: number;
  children: React.ReactNode;
}> = ({ x, y, w, h, title, delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 110 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        border: `1px solid ${HAIRLINE}`,
        background: PANEL,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
        padding: "20px 24px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontFamily: bodyFont,
          fontSize: 19,
          letterSpacing: "0.18em",
          color: MUTED,
          marginBottom: 14,
          fontWeight: 600,
        }}
      >
        {title}
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color = INK }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <div style={{ fontFamily: bodyFont, fontSize: 18, letterSpacing: "0.16em", color: MUTED }}>{label}</div>
    <div style={{ fontFamily: displayFont, fontSize: 52, fontWeight: 600, color, lineHeight: 1 }}>{value}</div>
  </div>
);

const LOG_LINES = [
  "flux-system  kustomization/velura-production reconciled · rev main@sha1:9f2c41",
  "velura-api   GET /api/products 200 · 41ms · trace 8f3ac2",
  "litellm      qwen3.8-27b-fp8 completion · 1,204 tok · tenant=ai-crm",
  "cnpg         wal archive 00000001000000A4 · barman s3 ok",
  "traefik      429 rate-limit · /api/auth · ip=10.42.0.18",
  "alloy        loki push 312 entries · labels kept: app,ns,level",
  "velura-api   POST /api/orders 201 · 88ms · idempotency hit",
  "vmalert      alert resolved · HighErrorRate · velura ns",
  "keycloak     token issued · realm=ba-ailab · user=svc-agent",
  "trivy        scan clean · digest sha256:7be1... · 0 HIGH fixable",
];

const LogStream: React.FC<{ frame: number }> = ({ frame }) => {
  const lineH = 34;
  const speed = 0.55;
  const shift = Math.floor((frame * speed) / lineH);
  const offset = (frame * speed) % lineH;
  const visible = 5;
  return (
    <div style={{ height: visible * lineH, overflow: "hidden", position: "relative" }}>
      <div style={{ transform: `translateY(${-offset}px)` }}>
        {Array.from({ length: visible + 1 }, (_, i) => {
          const idx = (shift + i) % LOG_LINES.length;
          const mins = String(12 + ((shift + i) % 40)).padStart(2, "0");
          return (
            <div
              key={`${shift}-${i}`}
              style={{
                height: lineH,
                fontFamily: bodyFont,
                fontSize: 20,
                color: i === 0 ? INK : MUTED,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              <span style={{ color: ACCENT, fontWeight: 600 }}>
                23:{mins}:{(shift * 7 + i * 13) % 60 < 10 ? "0" : ""}
                {(shift * 7 + i * 13) % 60}
              </span>
              {"  "}
              {LOG_LINES[idx]}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const GrafanaDashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleP = spring({ frame: frame - 4, fps, config: { damping: 200, stiffness: 90 } });
  const loopFade = interpolate(frame, [GRAFANA_DURATION - 16, GRAFANA_DURATION - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.12));

  const rpm = Math.round(840 + 90 * Math.sin(frame * 0.045) + 40 * Math.sin(frame * 0.13));
  const cost = (12.4 + frame * 0.011).toFixed(2);
  const tokens = (412000 + frame * 913).toLocaleString("en-US");

  const M = 120;
  const GAP = 24;
  const W = 1920 - M * 2;
  const colW = (W - GAP * 2) / 3;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, opacity: loopFade }}>
      <div
        style={{
          position: "absolute",
          left: M,
          top: 72,
          right: M,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          opacity: titleP,
        }}
      >
        <div>
          <div style={{ fontFamily: bodyFont, fontSize: 24, letterSpacing: "0.34em", color: ACCENT, fontWeight: 600 }}>
            OBSERVABILITY · GRAFANA 11.6.5
          </div>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: 58,
              fontWeight: 600,
              color: INK,
              marginTop: 14,
              letterSpacing: "-0.01em",
            }}
          >
            Platform, watched live
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: ACCENT, opacity: pulse }} />
          <div style={{ fontFamily: bodyFont, fontSize: 22, color: MUTED }}>grafana.royalai.dev</div>
        </div>
      </div>

      <Panel x={M} y={268} w={colW * 2 + GAP} h={300} title="CPU / GPU UTILIZATION · K3S NODES" delay={16}>
        <LineChart
          width={colW * 2 + GAP - 48}
          height={196}
          frame={frame}
          series={[
            { color: ACCENT, a: 0.11, b: 0.31, c: 0.83, base: 0.55, amp: 0.7 },
            { color: AMBER, a: 0.17, b: 0.47, c: 1.13, base: 0.68, amp: 0.55 },
          ]}
        />
        <div style={{ display: "flex", gap: 28, marginTop: 10, fontFamily: bodyFont, fontSize: 19, color: MUTED }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 14, height: 3, background: ACCENT, display: "inline-block" }} />
            cpu · ailab-hyperion
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 14, height: 3, background: AMBER, display: "inline-block" }} />
            gpu · RTX 5880 Ada
          </span>
        </div>
      </Panel>

      <Panel x={M + colW * 2 + GAP * 2} y={268} w={colW} h={300} title="AI GATEWAY · LITELLM" delay={28}>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, paddingTop: 6 }}>
          <Stat label="REQUESTS / MIN" value={String(rpm)} color={ACCENT} />
          <Stat label="TOKENS TODAY" value={tokens} />
          <Stat label="SPEND TODAY (USD)" value={`$${cost}`} />
        </div>
      </Panel>

      <Panel x={M} y={592} w={colW} h={264} title="REQUEST RATE" delay={40}>
        <LineChart
          width={colW - 48}
          height={172}
          frame={frame}
          fillFirst
          series={[{ color: INK, a: 0.23, b: 0.61, c: 1.31, base: 0.5, amp: 0.65 }]}
        />
      </Panel>

      <Panel x={M + colW + GAP} y={592} w={colW} h={264} title="ERROR 5XX / MIN" delay={52}>
        <Bars width={colW - 48} height={172} frame={frame} />
      </Panel>

      <Panel x={M + colW * 2 + GAP * 2} y={592} w={colW} h={264} title="LATENCY P95 · MS" delay={64}>
        <LineChart
          width={colW - 48}
          height={172}
          frame={frame}
          series={[{ color: ACCENT, a: 0.13, b: 0.53, c: 0.97, base: 0.42, amp: 0.6 }]}
        />
      </Panel>

      <Panel x={M} y={880} w={W} h={128} title="LOGS · GRAFANA ALLOY -> LOKI" delay={76}>
        <LogStream frame={frame} />
      </Panel>
    </AbsoluteFill>
  );
};
