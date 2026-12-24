"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";
import type { PlayerRef } from "@remotion/player";
import { COMP_HEIGHT, COMP_WIDTH, FPS } from "@/remotion/Root";

const Player = dynamic(
  () => import("@remotion/player").then((mod) => mod.Player),
  { ssr: false },
);

type RemotionPlayerProps = {
  component: ComponentType<Record<string, never>>;
  durationInFrames: number;
  className?: string;
  label: string;
};

function RemotionPlayerInner({
  component,
  durationInFrames,
  className,
  label,
}: RemotionPlayerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<PlayerRef | null>(null);
  const [reduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  const midFrame = Math.max(0, Math.floor(durationInFrames * 0.55));

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    if (reduced) {
      playerRef.current?.pause();
      playerRef.current?.seekTo(midFrame);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !document.hidden) {
          playerRef.current?.play();
        } else {
          playerRef.current?.pause();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) {
        playerRef.current?.pause();
      } else {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          playerRef.current?.play();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, midFrame]);

  return (
    <div ref={hostRef} className={className} role="img" aria-label={label}>
      <Player
        ref={playerRef}
        component={
          component as unknown as ComponentType<Record<string, unknown>>
        }
        durationInFrames={durationInFrames}
        fps={FPS}
        compositionWidth={COMP_WIDTH}
        compositionHeight={COMP_HEIGHT}
        initialFrame={reduced ? midFrame : 0}
        style={{ width: "100%", aspectRatio: "16 / 9" }}
        autoPlay={!reduced}
        loop={!reduced}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
      />
    </div>
  );
}

const DynamicRemotionPlayer = dynamic(
  () => Promise.resolve(RemotionPlayerInner),
  {
    ssr: false,
    loading: () => (
      <div
        className="player-frame"
        style={{ width: "100%", aspectRatio: "16 / 9" }}
        aria-hidden="true"
      />
    ),
  },
);

export function RemotionPlayer(props: RemotionPlayerProps) {
  return <DynamicRemotionPlayer {...props} />;
}
