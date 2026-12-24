"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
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

export function RemotionPlayer({
  component,
  durationInFrames,
  className,
  label,
}: RemotionPlayerProps) {
  return (
    <div className={className} role="img" aria-label={label}>
      <Player
        component={
          component as unknown as ComponentType<Record<string, unknown>>
        }
        durationInFrames={durationInFrames}
        fps={FPS}
        compositionWidth={COMP_WIDTH}
        compositionHeight={COMP_HEIGHT}
        style={{ width: "100%", aspectRatio: "16 / 9" }}
        autoPlay
        loop
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
      />
    </div>
  );
}
