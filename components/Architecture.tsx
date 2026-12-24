import { architectureNotes } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { RemotionPlayer } from "./RemotionPlayer";
import {
  MLOpsArchitecture,
  MLOPS_DURATION,
} from "@/remotion/compositions/MLOpsArchitecture";

export function Architecture() {
  return (
    <section className="section" id="architecture" aria-labelledby="architecture-heading">
      <div className="wrap">
        <SectionHead
          kicker="Architecture"
          title="System architecture"
          lead="The pattern behind the work: Medallion layers on Apache Iceberg and Parquet, modelled with dbt and Trino, delivered to K3s by Flux CD."
          headingId="architecture-heading"
        />

        <div className="asymmetric-split">
          <Reveal>
            <RemotionPlayer
              component={MLOpsArchitecture}
              durationInFrames={MLOPS_DURATION}
              className="player-frame"
              label="Animated diagram: Bronze, Silver and Gold data layers with drift monitoring feedback"
            />
          </Reveal>

          <div className="notes-stack">
            {architectureNotes.map((note) => (
              <Reveal key={note.title} className="note-card">
                <h3 className="note-title">{note.title}</h3>
                <p className="note-body">{note.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
