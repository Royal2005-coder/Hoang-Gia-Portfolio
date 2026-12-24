import { grafana } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { RemotionPlayer } from "./RemotionPlayer";
import { GrafanaDashboard, GRAFANA_DURATION } from "@/remotion/compositions/GrafanaDashboard";

export function Observability() {
  return (
    <section className="section" id="grafana" aria-labelledby="grafana-heading">
      <div className="wrap">
        <SectionHead
          kicker="Observability"
          title="Watched, end to end"
          lead="The same Grafana stack watching the lab platform and production services: metrics, logs, latency, errors, and AI Gateway spend on one wall."
          headingId="grafana-heading"
        />

        <div className="asymmetric-split">
          <Reveal>
            <RemotionPlayer
              component={GrafanaDashboard}
              durationInFrames={GRAFANA_DURATION}
              className="player-frame"
              label="Animated Grafana dashboard: CPU and GPU utilization, request rate, 5xx errors, p95 latency, AI Gateway spend, live log stream"
            />
          </Reveal>

          <div className="notes-stack">
            {grafana.stack.map((note) => (
              <Reveal key={note.title} className="note-card">
                <h3 className="note-title">{note.title}</h3>
                <p className="note-body">{note.body}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="grafana-actions">
          <a className="btn btn-ghost" href={grafana.url} target="_blank" rel="noreferrer">
            Open Grafana dashboards <span aria-hidden="true">↗</span>
          </a>
          <span className="grafana-note">grafana.royalai.dev · sign-in required</span>
        </Reveal>
      </div>
    </section>
  );
}
