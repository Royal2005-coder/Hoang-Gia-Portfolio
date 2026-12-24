import { projects, type Project } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { RemotionPlayer } from "./RemotionPlayer";
import { AutonomyLadder } from "./AutonomyLadder";
import { ProjectVisual } from "./ProjectVisuals";
import { VeluraShowreel, VELURA_DURATION } from "@/remotion/compositions/VeluraShowreel";

function ProjectBlock({ project }: { project: Project }) {
  const split = project.showreel || project.visual;
  return (
    <Reveal as="article" className="project">
      <div className="project-head">
        <span className="project-index">{project.index}</span>
        <span className="project-year">{project.year}</span>
      </div>
      <h3 className="project-name">{project.name}</h3>
      <p className="project-subtitle">{project.subtitle}</p>

      <div className={split ? "project-body project-body-split" : "project-body"}>
        <div className="project-text">
          <p className="project-description">{project.description}</p>
          <p className="project-metric">{project.metric}</p>
          <ul className="tag-list" aria-label="Stack">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="project-links">
            {project.live && (
              <a className="text-link" href={project.live} target="_blank" rel="noreferrer">
                Live site <span aria-hidden="true">↗</span>
              </a>
            )}
            {project.repo && (
              <a className="text-link" href={project.repo} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        {project.showreel && (
          <RemotionPlayer
            component={VeluraShowreel}
            durationInFrames={VELURA_DURATION}
            className="player-frame project-player"
            label="Velura showreel: AI Stylist, RAG semantic search, Virtual Try-On"
          />
        )}

        {project.visual && <ProjectVisual kind={project.visual} index={project.index} />}
      </div>

      {project.autonomy && <AutonomyLadder />}
    </Reveal>
  );
}

export function SelectedWork() {
  return (
    <section className="section" id="work" aria-labelledby="work-heading">
      <div className="wrap">
        <SectionHead
          number="02"
          kicker="Work"
          title="Selected work"
          lead="Nine systems built and shipped between 2025 and 2026 — an autonomous-enterprise platform, data platforms, AI products and the infrastructure under them."
          headingId="work-heading"
        />

        <div className="project-list">
          {projects.map((project) => (
            <ProjectBlock key={project.index} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
