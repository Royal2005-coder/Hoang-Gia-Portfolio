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
          number="03"
          kicker="Architecture"
          title="System architecture"
          lead="The pattern behind the work: Medallion layers on Parquet, modelled with dbt and DuckDB, delivered to K3s by Flux CD, monitored for drift."
          headingId="architecture-heading"
        />

        <Reveal>
          <RemotionPlayer
            component={MLOpsArchitecture}
            durationInFrames={MLOPS_DURATION}
            className="player-frame"
            label="Animated diagram: Bronze, Silver and Gold data layers with drift monitoring feedback"
          />
        </Reveal>

        <div className="notes-grid">
          {architectureNotes.map((note) => (
            <Reveal key={note.title} className="note">
              <h3 className="note-title">{note.title}</h3>
              <p className="note-body">{note.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
