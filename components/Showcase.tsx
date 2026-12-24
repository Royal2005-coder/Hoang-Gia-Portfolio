"use client";

import { useRef, useState } from "react";
import { showcaseVideos, type ShowcaseVideo } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

function VideoCard({ video, index }: { video: ShowcaseVideo; index: number }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    const el = videoRef.current;
    if (!el) return;
    void el.play();
  };

  return (
    <Reveal as="article" className="showcase-card">
      <div className="showcase-frame">
        <video
          ref={videoRef}
          className="showcase-video"
          src={video.src}
          poster={video.poster}
          controls={started}
          preload="metadata"
          playsInline
          onPlay={() => setStarted(true)}
          onPause={() => setStarted(false)}
          aria-label={`${video.title} — ${video.detail}`}
        />
        {!started && (
          <button
            type="button"
            className="showcase-play"
            onClick={play}
            aria-label={`Play ${video.title}`}
          >
            <span className="showcase-play-icon" aria-hidden="true">
              ▶
            </span>
            <span className="showcase-play-label">Play · {video.duration}</span>
          </button>
        )}
      </div>
      <div className="showcase-meta">
        <span className="showcase-index">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3 className="showcase-title">{video.title}</h3>
          <p className="showcase-detail">{video.detail}</p>
          <ul className="tag-list showcase-tags" aria-label="Stack">
            {video.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
        <span className="showcase-duration">{video.duration}</span>
      </div>
    </Reveal>
  );
}

export function Showcase() {
  return (
    <section className="section" id="showcase" aria-labelledby="showcase-heading">
      <div className="wrap">
        <SectionHead
          number="01"
          kicker="Showcase"
          title="Real systems, running live"
          lead="Screen recordings of the deployed systems — not mockups. What you see is what runs in production."
          headingId="showcase-heading"
        />
        <div className="showcase-grid">
          {showcaseVideos.map((video, i) => (
            <VideoCard key={video.src} video={video} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
