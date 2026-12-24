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
const PAPER = "#F5F3EF";
const MUTED = "#858585";
const ACCENT = "#B5CB79";
const HAIRLINE = "rgba(216,213,207,0.28)";

const displayFont = "var(--font-display), 'Space Grotesk', sans-serif";
const bodyFont = "var(--font-body), 'Inter Tight', sans-serif";

export const MLOPS_DURATION = 300;

type NodeSpec = {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  delay: number;
  accent?: boolean;
};

const NODES: NodeSpec[] = [
  { id: "sources", label: "SOURCES", sub: "APIs · files · streams", x: 120, y: 470, delay: 18 },
  { id: "bronze", label: "BRONZE", sub: "Raw ingest · Parquet", x: 470, y: 470, delay: 48 },
  { id: "silver", label: "SILVER", sub: "dbt + DuckDB · tested", x: 830, y: 470, delay: 84 },
  { id: "gold", label: "GOLD", sub: "Marts · 0 data drift", x: 1190, y: 470, delay: 120 },
  { id: "serve", label: "SERVE", sub: "Power BI · ML APIs", x: 1550, y: 470, delay: 156, accent: true },
];

const NODE_W = 250;
const NODE_H = 150;

const NodeBox: React.FC<{ node: NodeSpec }> = ({ node }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - node.delay, fps, config: { damping: 200, stiffness: 110 } });
  const scale = interpolate(p, [0, 1], [0.92, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: node.x,
        top: node.y,
        width: NODE_W,
        height: NODE_H,
        border: `1px solid ${node.accent ? ACCENT : HAIRLINE}`,
        background: "#161616",
        opacity: p,
        transform: `scale(${scale})`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 26px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontFamily: displayFont,
          fontSize: 34,
          fontWeight: 600,
          letterSpacing: "0.06em",
          color: node.accent ? ACCENT : PAPER,
        }}
      >
        {node.label}
      </div>
      <div style={{ fontFamily: bodyFont, fontSize: 21, color: MUTED, marginTop: 8 }}>{node.sub}</div>
    </div>
  );
};

/** Connector line between two nodes with a travelling packet. */
const Connector: React.FC<{ from: NodeSpec; to: NodeSpec; start: number }> = ({ from, to, start }) => {
  const frame = useCurrentFrame();
  const x1 = from.x + NODE_W;
  const x2 = to.x;
  const y = from.y + NODE_H / 2;
  const lineP = interpolate(frame, [start, start + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetT = interpolate(frame, [start + 10, start + 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetOpacity = interpolate(
    frame,
    [start + 10, start + 16, start + 40, start + 46],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x1,
          top: y,
          width: (x2 - x1) * lineP,
          height: 1,
          background: HAIRLINE,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x1 + (x2 - x1) * packetT - 4,
          top: y - 4,
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: ACCENT,
          opacity: packetOpacity,
        }}
      />
    </>
  );
};

export const MLOpsArchitecture: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleP = spring({ frame: frame - 4, fps, config: { damping: 200, stiffness: 90 } });
  const feedbackP = interpolate(frame, [210, 240], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const footerP = interpolate(frame, [236, 262], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const loopFade = interpolate(frame, [MLOPS_DURATION - 16, MLOPS_DURATION - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const silver = NODES[2];
  const gold = NODES[3];
  const feedbackY = silver.y + NODE_H + 110;

  return (
    <AbsoluteFill style={{ backgroundColor: OBSIDIAN, opacity: loopFade }}>
      <div style={{ position: "absolute", left: 120, top: 110, opacity: titleP }}>
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 24,
            letterSpacing: "0.34em",
            color: MUTED,
          }}
        >
          SYSTEM ARCHITECTURE
        </div>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 64,
            fontWeight: 600,
            color: PAPER,
            marginTop: 18,
            letterSpacing: "-0.01em",
          }}
        >
          Medallion data platform
        </div>
      </div>

      {NODES.slice(0, -1).map((node, i) => (
        <Connector key={node.id} from={node} to={NODES[i + 1]} start={node.delay + 26} />
      ))}
      {NODES.map((node) => (
        <NodeBox key={node.id} node={node} />
      ))}

      {/* feedback loop: drift monitoring from Gold back to Silver */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", left: 0, top: 0, opacity: feedbackP }}
      >
        <path
          d={`M ${gold.x + NODE_W / 2} ${gold.y + NODE_H} L ${gold.x + NODE_W / 2} ${feedbackY} L ${silver.x + NODE_W / 2} ${feedbackY} L ${silver.x + NODE_W / 2} ${silver.y + NODE_H + 6}`}
          fill="none"
          stroke={ACCENT}
          strokeWidth={1.5}
          strokeDasharray="6 6"
        />
        <path
          d={`M ${silver.x + NODE_W / 2 - 6} ${silver.y + NODE_H + 16} L ${silver.x + NODE_W / 2} ${silver.y + NODE_H + 4} L ${silver.x + NODE_W / 2 + 6} ${silver.y + NODE_H + 16}`}
          fill="none"
          stroke={ACCENT}
          strokeWidth={1.5}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: silver.x + NODE_W / 2 + 24,
          top: feedbackY - 14,
          fontFamily: bodyFont,
          fontSize: 21,
          color: ACCENT,
          opacity: feedbackP,
        }}
      >
        drift monitoring · PSI / KS-test
      </div>

      <div
        style={{
          position: "absolute",
          left: 120,
          bottom: 110,
          fontFamily: bodyFont,
          fontSize: 26,
          color: MUTED,
          opacity: footerP,
        }}
      >
        K3s · Flux CD GitOps · CloudNativePG + WAL archiving · RPO &lt; 5 min · 99.5% availability
      </div>
    </AbsoluteFill>
  );
};
