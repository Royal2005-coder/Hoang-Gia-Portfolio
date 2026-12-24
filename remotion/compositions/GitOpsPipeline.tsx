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

export const GITOPS_DURATION = 300;

type Stage = {
  label: string;
  sub: string;
  delay: number;
  accent?: boolean;
};

const STAGES: Stage[] = [
  { label: "LOCAL GATE", sub: "lint · test · spec check", delay: 16 },
  { label: "MR GATE", sub: "hadolint · gitleaks · contracts", delay: 52 },
  { label: "KANIKO", sub: "rootless build", delay: 88 },
  { label: "TRIVY", sub: "HIGH / CRITICAL gate", delay: 124 },
  { label: "CRANE", sub: "@sha256 digest push", delay: 160 },
  { label: "FLUX", sub: "GitOps reconcile", delay: 196 },
  { label: "PROD TAG", sub: "vX.Y.Z · kubeconform", delay: 232, accent: true },
];

const BOX_W = 216;
const BOX_H = 168;
const GAP = 40;
const START_X = (1920 - (STAGES.length * BOX_W + (STAGES.length - 1) * GAP)) / 2;
const ROW_Y = 452;

const StageBox: React.FC<{ stage: Stage; x: number }> = ({ stage, x }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - stage.delay, fps, config: { damping: 200, stiffness: 110 } });
  const passed = interpolate(frame, [stage.delay + 26, stage.delay + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: ROW_Y,
        width: BOX_W,
        height: BOX_H,
        border: `1px solid ${stage.accent ? ACCENT : HAIRLINE}`,
        background: "#161616",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
        padding: "22px 20px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 25,
            fontWeight: 600,
            letterSpacing: "0.04em",
            color: stage.accent ? ACCENT : PAPER,
            lineHeight: 1.15,
          }}
        >
          {stage.label}
        </div>
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            border: `1px solid ${passed > 0 ? ACCENT : HAIRLINE}`,
            color: ACCENT,
            fontSize: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: passed,
            flexShrink: 0,
          }}
        >
          ✓
        </div>
      </div>
      <div style={{ fontFamily: bodyFont, fontSize: 19, color: MUTED, marginTop: 12, lineHeight: 1.4 }}>
        {stage.sub}
      </div>
    </div>
  );
};

const Connector: React.FC<{ fromX: number; start: number }> = ({ fromX, start }) => {
  const frame = useCurrentFrame();
  const x1 = fromX + BOX_W;
  const x2 = x1 + GAP;
  const y = ROW_Y + BOX_H / 2;
  const lineP = interpolate(frame, [start, start + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetT = interpolate(frame, [start + 6, start + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetOpacity = interpolate(frame, [start + 6, start + 11, start + 25, start + 30], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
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

export const GitOpsPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleP = spring({ frame: frame - 4, fps, config: { damping: 200, stiffness: 90 } });
  const branchP = interpolate(frame, [222, 246], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const footerP = interpolate(frame, [248, 272], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const loopFade = interpolate(frame, [GITOPS_DURATION - 16, GITOPS_DURATION - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fluxX = START_X + 5 * (BOX_W + GAP);

  return (
    <AbsoluteFill style={{ backgroundColor: OBSIDIAN, opacity: loopFade }}>
      <div style={{ position: "absolute", left: 120, top: 110, opacity: titleP }}>
        <div style={{ fontFamily: bodyFont, fontSize: 24, letterSpacing: "0.34em", color: MUTED }}>
          SHARED CI/CD — GITLAB RUNNERS ON K8S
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
          Four gates, zero drift
        </div>
      </div>

      {STAGES.slice(0, -1).map((stage, i) => (
        <Connector key={stage.label} fromX={START_X + i * (BOX_W + GAP)} start={stage.delay + 30} />
      ))}
      {STAGES.map((stage, i) => (
        <StageBox key={stage.label} stage={stage} x={START_X + i * (BOX_W + GAP)} />
      ))}

      {/* staging branch under Flux */}
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: branchP }}>
        <path
          d={`M ${fluxX + BOX_W / 2} ${ROW_Y + BOX_H} L ${fluxX + BOX_W / 2} ${ROW_Y + BOX_H + 64}`}
          fill="none"
          stroke={ACCENT}
          strokeWidth={1.5}
          strokeDasharray="6 6"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: fluxX + BOX_W / 2 - 130,
          top: ROW_Y + BOX_H + 76,
          width: 260,
          textAlign: "center",
          fontFamily: bodyFont,
          fontSize: 20,
          color: ACCENT,
          opacity: branchP,
        }}
      >
        staging auto-rollout ← main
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
        Immutable digests · zero-downtime (maxUnavailable: 0) · CI holds no cluster credentials
      </div>
    </AbsoluteFill>
  );
};
