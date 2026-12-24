import { moreSystems, projects, type Project } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { AutonomyLadder } from "./AutonomyLadder";
import { ProjectVisual } from "./ProjectVisuals";
import { PipelineDiagram } from "./PipelineDiagram";

function ProjectBlock({ project }: { project: Project }) {
  const split = Boolean(project.pipeline || project.visual);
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

        {project.pipeline && (
          <PipelineDiagram variant={project.pipeline} index={project.index} />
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
          kicker="Flagship Systems"
          title="Selected work"
          lead="Five flagship architectures built across streaming lakehouses, zero-PII attribution, DRM telemetry, autonomous enterprise ERP, and Kimball BI."
          headingId="work-heading"
        />

        <div className="project-list">
          {projects.map((project) => (
            <ProjectBlock key={project.index} project={project} />
          ))}
        </div>

        <Reveal className="archive-block">
          <div className="archive-head">
            <h3 className="archive-title">More Shipped Systems</h3>
            <p className="archive-lead">
              Seven additional production applications, ML pipelines, and engineering tools shipped between 2025 and 2026.
            </p>
          </div>
          <div className="archive-grid">
            {moreSystems.map((item) => (
              <article key={item.name} className="archive-card">
                <div className="archive-card-top">
                  <div>
                    <h4 className="archive-card-name">{item.name}</h4>
                    <p className="archive-card-sub">{item.subtitle}</p>
                  </div>
                  <span className="archive-card-year">{item.year}</span>
                </div>
                <p className="archive-card-summary">{item.summary}</p>
                <p className="archive-card-metric">{item.metric}</p>
                <ul className="tag-list" aria-label="Stack">
                  {item.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
                {(item.live || item.repo) && (
                  <div className="project-links">
                    {item.live && (
                      <a className="text-link" href={item.live} target="_blank" rel="noreferrer">
                        Live site <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {item.repo && (
                      <a className="text-link" href={item.repo} target="_blank" rel="noreferrer">
                        GitHub <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
