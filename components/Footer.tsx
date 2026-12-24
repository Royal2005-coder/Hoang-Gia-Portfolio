import { profile } from "@/content/data";
import { Reveal } from "./Reveal";

export function Footer() {
  return (
    <footer className="footer" id="contact" aria-labelledby="contact-heading">
      <div className="wrap">
        <Reveal>
          <span className="section-kicker">Contact</span>
          <h2 className="footer-title" id="contact-heading">
            Let&apos;s build reliable
            <br />
            data systems.
          </h2>
          <div className="footer-actions">
            <a className="btn btn-solid" href={`mailto:${profile.email}`}>
              Email {profile.email}
            </a>
            <a
              className="btn btn-ghost"
              href={profile.cvDataEngineer}
              target="_blank"
              rel="noreferrer"
            >
              Data Eng CV (PDF) <span aria-hidden="true">↗</span>
            </a>
            <a
              className="btn btn-ghost"
              href={profile.cvMlops}
              target="_blank"
              rel="noreferrer"
            >
              MLOps CV (PDF) <span aria-hidden="true">↗</span>
            </a>
            <a className="btn btn-ghost" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <a className="btn btn-ghost" href={profile.github} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </Reveal>

        <div className="footer-base">
          <span>© 2026 {profile.name}</span>
          <span>{profile.location}</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
