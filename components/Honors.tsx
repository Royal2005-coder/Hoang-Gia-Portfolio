import { certifications, honors, skillGroups } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

export function Honors() {
  return (
    <section className="section" id="honors" aria-labelledby="honors-heading">
      <div className="wrap">
        <SectionHead
          kicker="Credentials"
          title="Certifications & honors"
          headingId="honors-heading"
        />

        <div className="honors-grid">
          <Reveal className="honors-block">
            <h3 className="honors-block-title">Certifications</h3>
            <ul className="credential-list">
              {certifications.map((cert) => (
                <li key={cert.name} className="credential-card">
                  <span className="credential-name">{cert.name}</span>
                  <span className="credential-meta">
                    {cert.issuer} · {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="honors-block">
            <h3 className="honors-block-title">Honors &amp; research</h3>
            <ul className="credential-list">
              {honors.map((honor) => (
                <li key={`${honor.name}-${honor.detail}`} className="credential-card">
                  <span className="credential-name">{honor.name}</span>
                  <span className="credential-meta">
                    {honor.detail} · {honor.year}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="skills-block">
          <h3 className="honors-block-title">Technical Stack</h3>
          <div className="skills-rows">
            {skillGroups.map((group) => (
              <div key={group.title} className="skill-row">
                <h4 className="skill-group-title">{group.title}</h4>
                <ul className="tag-list">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
