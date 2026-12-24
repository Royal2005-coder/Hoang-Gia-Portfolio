"use client";

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const OBSIDIAN = "#101010";
const PANEL = "#161616";
const PAPER = "#F5F3EF";
const MUTED = "#858585";
const ACCENT = "#B5CB79";
const HAIRLINE = "rgba(216,213,207,0.28)";

const displayFont = "var(--font-display), 'Space Grotesk', sans-serif";
const bodyFont = "var(--font-body), 'Inter Tight', sans-serif";
const monoFont = "ui-monospace, 'SF Mono', Menlo, monospace";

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
    <AbsoluteFill style={{ background: OBSIDIAN }}>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 64,
          fontFamily: monoFont,
          fontSize: 21,
          letterSpacing: "0.28em",
          color: ACCENT,
        }}
      >
        TEXT-TO-SQL · SEMANTIC LAYER
      </div>

      {/* Question + tokens */}
      <Panel x={96} y={150} w={760} h={300} delay={4} title="01 · QUESTION">
        <div style={{ fontFamily: displayFont, fontSize: 40, lineHeight: 1.3, color: PAPER, minHeight: 104 }}>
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
                border: `1px solid ${ACCENT}`,
                color: ACCENT,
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

      {/* Semantic layer */}
      <Panel x={960} y={150} w={864} h={300} delay={128} title="02 · SEMANTIC LAYER — 31 CAPABILITIES">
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
              <span style={{ color: PAPER, minWidth: 190 }}>{m.from}</span>
              <span style={{ color: ACCENT }}>→</span>
              <span style={{ color: MUTED }}>{m.to}</span>
            </div>
          );
        })}
        <div style={{ fontFamily: bodyFont, fontSize: 22, color: MUTED, marginTop: 6 }}>
          Guardrails: sanitized queries, governed metrics only.
        </div>
      </Panel>

      {/* SQL */}
      <Panel x={96} y={510} w={980} h={430} delay={164} title="03 · GENERATED SQL">
        {SQL_LINES.map((line, i) => (
          <div
            key={line}
            style={{
              fontFamily: monoFont,
              fontSize: 27,
              lineHeight: 1.55,
              color: i === 0 ? PAPER : "#c9c9c9",
              opacity: sqlP(i),
              whiteSpace: "pre",
            }}
          >
            {line}
          </div>
        ))}
      </Panel>

      <Arrow x={1100} y={715} delay={240} />

      {/* Result */}
      <Panel x={1180} y={510} w={644} h={430} delay={236} title="04 · ANSWER">
        {BARS.map((bar, i) => {
          const p = interpolate(frame, [248 + i * 8, 268 + i * 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div key={bar.label} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24 }}>
              <span style={{ fontFamily: monoFont, fontSize: 22, color: MUTED, width: 86 }}>{bar.label}</span>
              <div style={{ flex: 1, height: 26, background: "#222222", position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: `${bar.value * p * 100}%`,
                    background: i === 0 ? ACCENT : "#6f7d5c",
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
              color: OBSIDIAN,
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
              color: PAPER,
              border: `1px solid ${HAIRLINE}`,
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
