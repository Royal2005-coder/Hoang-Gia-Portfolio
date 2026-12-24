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
const HAIRLINE = "rgba(216,213,207,0.22)";

const displayFont = "var(--font-display), 'Space Grotesk', sans-serif";
const bodyFont = "var(--font-body), 'Inter Tight', sans-serif";

const MaskedLine: React.FC<{
  text: string;
  delay: number;
  fontSize: number;
  color?: string;
  letterSpacing?: string;
  fontWeight?: number;
}> = ({ text, delay, fontSize, color = PAPER, letterSpacing = "-0.01em", fontWeight = 600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, stiffness: 90, mass: 0.9 },
  });
  const y = interpolate(progress, [0, 1], [fontSize * 1.15, 0]);
  return (
    <div style={{ overflow: "hidden", lineHeight: 1.02 }}>
      <div
        style={{
          transform: `translateY(${y}px)`,
          fontFamily: displayFont,
          fontSize,
          fontWeight,
          letterSpacing,
          color,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** A hairline with one accent packet travelling along it. */
const DataLine: React.FC<{ top: number; startFrame: number; duration: number; width: number }> = ({
  top,
  startFrame,
  duration,
  width,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [startFrame - 6, startFrame + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", top, left: 0, width, height: 1, background: HAIRLINE, opacity }}>
      <div
        style={{
          position: "absolute",
          top: -3,
          left: `${t * 100}%`,
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: ACCENT,
          transform: "translateX(-50%)",
        }}
      />
    </div>
  );
};

export const HERO_INTRO_DURATION = 240;

export const HeroIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const ruleProgress = spring({
    frame: frame - 78,
    fps,
    config: { damping: 200, stiffness: 70 },
  });
  const roleOpacity = interpolate(frame, [92, 116], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const roleY = interpolate(frame, [92, 116], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const metaOpacity = interpolate(frame, [120, 144], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Fade out at the end so the loop restarts cleanly.
  const loopFade = interpolate(frame, [HERO_INTRO_DURATION - 18, HERO_INTRO_DURATION - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: OBSIDIAN, opacity: loopFade }}>
      {/* restrained data-flow lines */}
      <DataLine top={150} startFrame={30} duration={150} width={width} />
      <DataLine top={900} startFrame={70} duration={150} width={width} />

      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 26,
            letterSpacing: "0.34em",
            color: MUTED,
            marginBottom: 36,
            opacity: metaOpacity,
          }}
        >
          PORTFOLIO — 2026
        </div>

        <MaskedLine text="NGUYỄN TÔ" delay={10} fontSize={168} />
        <MaskedLine text="HOÀNG GIA" delay={24} fontSize={168} />

        <div
          style={{
            marginTop: 44,
            height: 3,
            width: `${ruleProgress * 420}px`,
            background: ACCENT,
          }}
        />

        <div
          style={{
            marginTop: 40,
            fontFamily: bodyFont,
            fontSize: 34,
            letterSpacing: "0.18em",
            color: PAPER,
            opacity: roleOpacity,
            transform: `translateY(${roleY}px)`,
          }}
        >
          AI &amp; DATA ENGINEER — MLOPS &amp; DATA PLATFORMS
        </div>

        <div
          style={{
            marginTop: 18,
            fontFamily: bodyFont,
            fontSize: 26,
            color: MUTED,
            opacity: metaOpacity,
          }}
        >
          Ho Chi Minh City · University of Economics and Law, VNU-HCM
        </div>
      </div>
    </AbsoluteFill>
  );
};
