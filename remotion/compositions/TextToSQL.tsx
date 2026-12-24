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
const TRACK = "#E2E8F0";
const INK = "#0F172A";
const MUTED = "#475569";
const ACCENT = "#1D4ED8";
const ON_ACCENT = "#FFFFFF";
const HAIRLINE = "rgba(15,23,42,0.16)";

const displayFont = "var(--font-display), 'Space Grotesk', sans-serif";
const bodyFont = "var(--font-body), 'Plus Jakarta Sans', sans-serif";
const monoFont = "var(--font-mono), 'JetBrains Mono', ui-monospace, monospace";

export const TEXTTOSQL_DURATION = 330;

const QUESTION = "Which warehouse grew revenue fastest this quarter?";
const TOKENS = ["warehouse", "revenue", "fastest", "quarter"];
const MAPPINGS = [
  { from: "warehouse", to: "dim_warehouse" },
  { from: "revenue", to: "SUM(fct_sales.amount)" },
  { from: "quarter", to: "dim_date.quarter" },
];
const SQL_LINES = [
  "SELECT w.name, SUM(s.amount) AS revenue",
  "FROM fct_sales s",
  "JOIN dim_warehouse w ON w.id = s.warehouse_id",
  "JOIN dim_date d ON d.id = s.date_id",
  "WHERE d.quarter = '2026-Q3'",
  "GROUP BY w.name ORDER BY revenue DESC;",
];
const BARS = [
  { label: "WH-01", value: 0.92 },
  { label: "WH-04", value: 0.74 },
  { label: "WH-02", value: 0.58 },
  { label: "WH-07", value: 0.41 },
];

const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay: number;
  title: string;
  children: React.ReactNode;
}> = ({ x, y, w, h, delay, title, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 120 } });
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
        transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px)`,
        padding: "28px 32px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 19,
          letterSpacing: "0.24em",
          color: MUTED,
          marginBottom: 22,
          fontWeight: 600,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
};

const Arrow: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 56,
        height: 2,
        background: ACCENT,
        transform: `scaleX(${p})`,
        transformOrigin: "left center",
        opacity: p,
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -2,
          top: -5,
          width: 0,
          height: 0,
          borderTop: "6px solid transparent",
          borderBottom: "6px solid transparent",
          borderLeft: `10px solid ${ACCENT}`,
        }}
      />
    </div>
  );
};

export const TextToSQL: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = Math.floor(
    interpolate(frame, [12, 72], [0, QUESTION.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const tokenP = (i: number) =>
    interpolate(frame, [80 + i * 12, 88 + i * 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const sqlP = (i: number) =>
    interpolate(frame, [176 + i * 10, 186 + i * 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const badgeP = interpolate(frame, [262, 276], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: BG }}>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 64,
          fontFamily: monoFont,
          fontSize: 21,
          letterSpacing: "0.28em",
          color: ACCENT,
          fontWeight: 600,
        }}
      >
        TEXT-TO-SQL · SEMANTIC LAYER
      </div>

      <Panel x={96} y={150} w={760} h={300} delay={4} title="STAGE 01 · QUESTION">
        <div style={{ fontFamily: displayFont, fontSize: 40, lineHeight: 1.3, color: INK, minHeight: 104 }}>
          “{QUESTION.slice(0, typed)}
          <span style={{ color: ACCENT }}>{frame % 30 < 15 ? "▍" : ""}</span>”
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          {TOKENS.map((tok, i) => (
            <span
              key={tok}
              style={{
                fontFamily: monoFont,
                fontSize: 21,
                padding: "8px 16px",
                border: `1.5px solid ${ACCENT}`,
                background: "rgba(29,78,216,0.06)",
                color: ACCENT,
                fontWeight: 600,
                opacity: tokenP(i),
                transform: `translateY(${interpolate(tokenP(i), [0, 1], [10, 0])}px)`,
              }}
            >
              {tok}
            </span>
          ))}
        </div>
      </Panel>

      <Arrow x={880} y={292} delay={140} />

      <Panel x={960} y={150} w={864} h={300} delay={128} title="STAGE 02 · SEMANTIC LAYER · 31 CAPABILITIES">
        {MAPPINGS.map((m, i) => {
          const p = interpolate(frame, [146 + i * 14, 156 + i * 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={m.from}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                fontFamily: monoFont,
                fontSize: 26,
                marginBottom: 20,
                opacity: p,
              }}
            >
              <span style={{ color: INK, minWidth: 190, fontWeight: 600 }}>{m.from}</span>
              <span style={{ color: ACCENT }}>→</span>
              <span style={{ color: MUTED }}>{m.to}</span>
            </div>
          );
        })}
        <div style={{ fontFamily: bodyFont, fontSize: 22, color: MUTED, marginTop: 6 }}>
          Guardrails: sanitized queries, governed metrics only.
        </div>
      </Panel>

      <Panel x={96} y={510} w={980} h={430} delay={164} title="STAGE 03 · GENERATED SQL">
        {SQL_LINES.map((line, i) => (
          <div
            key={line}
            style={{
              fontFamily: monoFont,
              fontSize: 27,
              lineHeight: 1.55,
              color: i === 0 ? ACCENT : INK,
              fontWeight: i === 0 ? 600 : 400,
              opacity: sqlP(i),
              whiteSpace: "pre",
            }}
          >
            {line}
          </div>
        ))}
      </Panel>

      <Arrow x={1100} y={715} delay={240} />

      <Panel x={1180} y={510} w={644} h={430} delay={236} title="STAGE 04 · ANSWER">
        {BARS.map((bar, i) => {
          const p = interpolate(frame, [248 + i * 8, 268 + i * 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div key={bar.label} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24 }}>
              <span style={{ fontFamily: monoFont, fontSize: 22, color: MUTED, width: 86 }}>{bar.label}</span>
              <div style={{ flex: 1, height: 26, background: TRACK, position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: `${bar.value * p * 100}%`,
                    background: i === 0 ? ACCENT : "#64748B",
                  }}
                />
              </div>
            </div>
          );
        })}
        <div style={{ display: "flex", gap: 16, marginTop: 30, opacity: badgeP }}>
          <span
            style={{
              fontFamily: displayFont,
              fontSize: 30,
              fontWeight: 600,
              color: ON_ACCENT,
              background: ACCENT,
              padding: "10px 20px",
            }}
          >
            97.3% accuracy
          </span>
          <span
            style={{
              fontFamily: displayFont,
              fontSize: 30,
              fontWeight: 600,
              color: INK,
              border: `1.5px solid ${HAIRLINE}`,
              background: BG,
              padding: "10px 20px",
            }}
          >
            3.2s reporting
          </span>
        </div>
      </Panel>
    </AbsoluteFill>
  );
};
