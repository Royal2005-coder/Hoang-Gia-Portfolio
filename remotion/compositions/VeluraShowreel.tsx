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
const SURFACE = "#FFFFFF";
const TINT = "#F1F5F9";
const INK = "#0F172A";
const MUTED = "#475569";
const ACCENT = "#1D4ED8";
const HAIRLINE = "rgba(15,23,42,0.16)";

const displayFont = "var(--font-display), 'Space Grotesk', sans-serif";
const bodyFont = "var(--font-body), 'Plus Jakarta Sans', sans-serif";

export const VELURA_DURATION = 240;

type Beat = {
  tag: string;
  title: string;
  line: string;
  start: number;
};

const BEATS: Beat[] = [
  { tag: "CAPABILITY · STYLIST", title: "AI Stylist", line: "Outfit recommendations from a single photo", start: 8 },
  { tag: "CAPABILITY · RETRIEVAL", title: "RAG Semantic Search", line: "pgvector retrieval over the live catalogue", start: 88 },
  { tag: "CAPABILITY · VISION", title: "Virtual Try-On", line: "See the garment before it ships", start: 168 },
];

const BEAT_LEN = 80;

const UiFrame: React.FC<{ beat: number; progress: number }> = ({ beat, progress }) => {
  const rows = [0, 1, 2];
  return (
    <div
      style={{
        width: 760,
        height: 560,
        border: `1px solid ${HAIRLINE}`,
        background: SURFACE,
        padding: 36,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: displayFont, fontSize: 26, letterSpacing: "0.22em", color: INK, fontWeight: 600 }}>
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
                border: `1px solid ${i === 1 ? ACCENT : HAIRLINE}`,
                background: i === 1 ? TINT : "transparent",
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
              border: `1.5px solid ${ACCENT}`,
              height: 64,
              display: "flex",
              alignItems: "center",
              padding: "0 22px",
              fontFamily: bodyFont,
              fontSize: 22,
              color: MUTED,
              background: TINT,
            }}
          >
            “linen shirt for a summer wedding...”
          </div>
          {rows.map((i) => (
            <div
              key={i}
              style={{
                height: 44,
                background: TINT,
                border: `1px solid ${HAIRLINE}`,
                width: `${interpolate(progress, [0, 1], [30, 100 - i * 18])}%`,
              }}
            />
          ))}
        </div>
      )}

      {beat === 2 && (
        <div style={{ display: "flex", gap: 20, flex: 1 }}>
          <div style={{ flex: 1, border: `1px solid ${HAIRLINE}`, background: TINT, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 150,
                height: 300,
                transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 1], [0.9, 1])})`,
                border: `2px solid ${ACCENT}`,
                borderRadius: 75,
              }}
            />
          </div>
          <div style={{ width: 200, display: "flex", flexDirection: "column", gap: 16 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ height: 62, border: `1px solid ${HAIRLINE}`, background: TINT }} />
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
            fontSize: 24,
            letterSpacing: "0.26em",
            color: ACCENT,
            fontWeight: 600,
            transform: `translateY(${titleY}px)`,
          }}
        >
          {beat.tag}
        </div>
        <div style={{ overflow: "hidden", marginTop: 26 }}>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: 92,
              fontWeight: 600,
              lineHeight: 1.08,
              color: INK,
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
    <AbsoluteFill style={{ backgroundColor: BG, opacity: loopFade }}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 84,
          fontFamily: bodyFont,
          fontSize: 24,
          letterSpacing: "0.34em",
          color: MUTED,
          fontWeight: 600,
        }}
      >
        VELURA · AI FASHION E-COMMERCE
      </div>
      {BEATS.map((beat, i) => (
        <BeatScene key={beat.tag} beat={beat} beatIndex={i} />
      ))}
    </AbsoluteFill>
  );
};
