import { about, profile } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

export function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-heading">
      <div className="wrap">
        <SectionHead number="08" kicker="About" title="About" headingId="about-heading" />

        <Reveal className="about-grid">
          <div className="about-text">
            {about.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <dl className="about-facts">
            <div>
              <dt>Education</dt>
              <dd>{profile.education}</dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>Data platforms · Text-to-SQL · MLOps on Kubernetes</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
