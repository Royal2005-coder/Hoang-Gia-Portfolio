"use client";

import dynamic from "next/dynamic";

const BackgroundStreamCanvas = dynamic(
  () => import("./BackgroundStreamCanvas"),
  { ssr: false },
);

const BackgroundArcsCanvas = dynamic(
  () => import("./BackgroundArcsCanvas"),
  { ssr: false },
);

/* Full-page Infinite Data Stream background: a fixed WebGL perspective
   terrain of points flowing from a bright horizon toward the viewer
   behind every section (v10: the same material as the hero's
   DataStreamField), tinted by scroll progress, with a faint
   attention-arc layer drifting through it (v7). Falls back to a static
   CSS grid when WebGL is unavailable or the user prefers reduced
   motion (the canvas components decide and render nothing in those
   cases; the CSS fallback stays visible). */
export function BackgroundStream() {
  return (
    <div className="bg-stream" aria-hidden="true">
      <div className="bg-stream-fallback" />
      <BackgroundStreamCanvas />
      <BackgroundArcsCanvas />
      <div className="bg-stream-shade" />
    </div>
  );
}
