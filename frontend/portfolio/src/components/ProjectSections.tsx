import type { Project } from "@/lib/portfolioData";

function Placeholder({ project }: { project: Project }) {
  return <p className="site-card-body">{project.status === "planned" ? "Planned." : "Write-up coming."}</p>;
}

export function WhySection({ project }: { project: Project }) {
  return (
    <section className="site-section">
      <h2 className="site-label">Why I built it</h2>
      {project.why.length > 0 ? <p className="site-card-body">{project.why}</p> : <Placeholder project={project} />}
    </section>
  );
}

export function LearnedSection({ project }: { project: Project }) {
  return (
    <section className="site-section">
      <h2 className="site-label">What I learned</h2>
      {project.learned.length > 0 ? (
        <ol className="site-timeline">
          <li className="site-timeline-item">
            <div className="site-card">
              <p className="site-card-body">{project.learned}</p>
            </div>
          </li>
        </ol>
      ) : <Placeholder project={project} />}
    </section>
  );
}

export function HowSection({ project }: { project: Project }) {
  return (
    <section className="site-section">
      <h2 className="site-label">How it works</h2>
      {project.diagram ? (
        <img
          className="project-diagram"
          src={project.diagram}
          alt={`${project.name} architecture`}
        />
      ) : null}
      {project.how.map((paragraph) => <p key={paragraph} className="site-card-body">{paragraph}</p>)}
      <ul className="site-chips project-stack">
        {project.stack.map((tech) => <li key={tech} className="site-chip">{tech}</li>)}
      </ul>
    </section>
  );
}
