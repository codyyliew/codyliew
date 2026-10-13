import { projects } from "@/lib/portfolioData";

export default function ProjectsSection() {
  return (
    <section id="projects" className="site-section">
      <h3 className="site-label">Projects</h3>
      <div className="site-grid">
        {projects.map((project) => (
          <div key={project.name} className="site-card">
            <h4 className="site-project-name">{project.name}</h4>
            <p className="site-card-body">{project.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
