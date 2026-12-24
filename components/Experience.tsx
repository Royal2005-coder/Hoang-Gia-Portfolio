import { experience } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { RemotionPlayer } from "./RemotionPlayer";
import { TransformerExplainer } from "./TransformerExplainer";
import { TextToSQL, TEXTTOSQL_DURATION } from "@/remotion/compositions/TextToSQL";

export function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="experience-heading">
      <div className="wrap">
        <SectionHead
          number="06"
          kicker="Experience"
          title="Experience"
          lead="Four roles across a university AI lab, a commodities firm, a French remote team and a media studio."
          headingId="experience-heading"
        />

        <ol className="timeline">
          {experience.map((role) => (
            <Reveal as="li" key={`${role.org}-${role.period}`} className="timeline-item">
              <span className="timeline-period">{role.period}</span>
              <div className="timeline-main">
                <h3 className="timeline-title">{role.title}</h3>
                <p className="timeline-org">{role.org}</p>
                <p className="timeline-description">{role.description}</p>
                <p className="timeline-stack">{role.stack}</p>
                {role.visual === "texttosql" && (
                  <RemotionPlayer
                    component={TextToSQL}
                    durationInFrames={TEXTTOSQL_DURATION}
                    className="player-frame timeline-player"
                    label="Text-to-SQL flow: natural-language question, semantic layer mapping, generated SQL, chart answer — 97.3% accuracy, 3.2s reporting"
                  />
                )}
                {role.transformer && <TransformerExplainer />}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
