import type { Project } from "@/lib/portfolioData";

function Placeholder({ project }: { project: Project }) {
  return <p className="site-card-body">{project.status === "planned" ? "Planned." : "Write-up coming."}</p>;
}

export function WhySection({ project }: { project: Project }) {
  return (
    <section className="site-section">
      <h2 className="site-label">Why I built it</h2>
      {project.why.length > 0
        ? project.why.map((paragraph) => <p key={paragraph} className="site-card-body">{paragraph}</p>)
        : <Placeholder project={project} />}
    </section>
  );
}

export function LearnedSection({ project }: { project: Project }) {
  return (
    <section className="site-section">
      <h2 className="site-label">What I learned</h2>
      {project.learned.length > 0 ? (
        <ol className="site-timeline">
          {project.learned.map((entry) => (
            <li key={`${entry.date}-${entry.title}`} className="site-timeline-item">
              <div className="site-card">
                <span className="site-timeline-badge">{entry.date}</span>
                <h3 className="site-project-name">{entry.title}</h3>
                <p className="site-card-body">{entry.body}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : <Placeholder project={project} />}
    </section>
  );
}

export function HowSection({ project }: { project: Project }) {
  return (
    <section className="site-section">
      <h2 className="site-label">How it works</h2>
      {project.how.map((paragraph) => <p key={paragraph} className="site-card-body">{paragraph}</p>)}
      <ul className="site-chips project-stack">
        {project.stack.map((tech) => <li key={tech} className="site-chip">{tech}</li>)}
      </ul>
    </section>
  );
}
