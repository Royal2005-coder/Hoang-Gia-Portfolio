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

export const VELURA_DURATION = 240;

type Beat = {
  index: string;
  title: string;
  line: string;
  start: number;
};

const BEATS: Beat[] = [
  { index: "01", title: "AI Stylist", line: "Outfit recommendations from a single photo", start: 8 },
  { index: "02", title: "RAG Semantic Search", line: "pgvector retrieval over the live catalogue", start: 88 },
  { index: "03", title: "Virtual Try-On", line: "See the garment before it ships", start: 168 },
];

const BEAT_LEN = 80;

/** Abstract storefront frame: hairline panels, no imagery. */
const UiFrame: React.FC<{ beat: number; progress: number }> = ({ beat, progress }) => {
  const rows = [0, 1, 2];
  return (
    <div
      style={{
        width: 760,
        height: 560,
        border: `1px solid ${HAIRLINE}`,
        background: "#141414",
        padding: 36,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: displayFont, fontSize: 26, letterSpacing: "0.22em", color: PAPER }}>
          VELURA
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 34,
                height: 6,
                background: i === beat ? ACCENT : HAIRLINE,
              }}
            />
          ))}
        </div>
      </div>

      {beat === 0 && (
        <div style={{ display: "flex", gap: 20, flex: 1 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                flex: 1,
                border: `1px solid ${HAIRLINE}`,
                background: i === 1 ? "#1d1d1d" : "transparent",
                transform: `translateY(${interpolate(progress, [0, 1], [26, 0]) * (i + 1) * 0.4}px)`,
              }}
            />
          ))}
        </div>
      )}

      {beat === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
          <div
            style={{
              border: `1px solid ${ACCENT}`,
              height: 64,
              display: "flex",
              alignItems: "center",
              padding: "0 22px",
              fontFamily: bodyFont,
              fontSize: 22,
              color: MUTED,
            }}
          >
            “linen shirt for a summer wedding…”
          </div>
          {rows.map((i) => (
            <div
              key={i}
              style={{
                height: 44,
                background: "#1d1d1d",
                width: `${interpolate(progress, [0, 1], [30, 100 - i * 18])}%`,
              }}
            />
          ))}
        </div>
      )}

      {beat === 2 && (
        <div style={{ display: "flex", gap: 20, flex: 1 }}>
          <div style={{ flex: 1, border: `1px solid ${HAIRLINE}`, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 150,
                height: 300,
                transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 1], [0.9, 1])})`,
                border: `1px solid ${ACCENT}`,
                borderRadius: 75,
              }}
            />
          </div>
          <div style={{ width: 200, display: "flex", flexDirection: "column", gap: 16 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ height: 62, border: `1px solid ${HAIRLINE}` }} />
            ))}
          </div>
        </div>
      )}

      <div style={{ fontFamily: bodyFont, fontSize: 20, color: MUTED }}>
        Angular · Node API · Supabase · K3s GitOps
      </div>
    </div>
  );
};

const BeatScene: React.FC<{ beat: Beat; beatIndex: number }> = ({ beat, beatIndex }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - beat.start;
  if (local < -10 || local > BEAT_LEN + 10) return null;

  const enter = spring({ frame: local, fps, config: { damping: 200, stiffness: 90 } });
  const exit = interpolate(local, [BEAT_LEN - 14, BEAT_LEN], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(enter, exit);
  const titleY = interpolate(enter, [0, 1], [70, 0]);
  const frameX = interpolate(enter, [0, 1], [90, 0]);

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 0,
          bottom: 0,
          width: 880,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 26,
            letterSpacing: "0.3em",
            color: ACCENT,
            transform: `translateY(${titleY}px)`,
          }}
        >
          {beat.index} / 03
        </div>
        <div style={{ overflow: "hidden", marginTop: 26 }}>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: 92,
              fontWeight: 600,
              lineHeight: 1.04,
              color: PAPER,
              transform: `translateY(${titleY}px)`,
            }}
          >
            {beat.title}
          </div>
        </div>
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 30,
            color: MUTED,
            marginTop: 28,
            transform: `translateY(${titleY}px)`,
          }}
        >
          {beat.line}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 120,
          top: "50%",
          transform: `translate(${frameX}px, -50%)`,
        }}
      >
        <UiFrame beat={beatIndex} progress={enter} />
      </div>
    </AbsoluteFill>
  );
};

export const VeluraShowreel: React.FC = () => {
  const frame = useCurrentFrame();
  const loopFade = interpolate(frame, [VELURA_DURATION - 14, VELURA_DURATION - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: OBSIDIAN, opacity: loopFade }}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 84,
          fontFamily: bodyFont,
          fontSize: 24,
          letterSpacing: "0.34em",
          color: MUTED,
        }}
      >
        VELURA — AI FASHION E-COMMERCE
      </div>
      {BEATS.map((beat, i) => (
        <BeatScene key={beat.index} beat={beat} beatIndex={i} />
      ))}
    </AbsoluteFill>
  );
};
