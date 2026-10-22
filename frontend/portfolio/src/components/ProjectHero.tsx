import Image from "next/image";
import TryItButton from "@/components/TryItButton";
import type { Project } from "@/lib/portfolioData";

function monogramOf(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

export default function ProjectHero({ project }: { project: Project }) {
  return (
    <header className="project-hero">
      <div className="project-icon" aria-hidden="true">
        {project.logo ? (
          <Image src={project.logo} alt="" width={96} height={96} />
        ) : (
          monogramOf(project.name)
        )}
      </div>
      <div className="project-hero-text">
        <h1>{project.name}</h1>
        <p className="project-tagline">{project.description}</p>
        <div className="project-hero-actions">
          <TryItButton project={project} />
          <span className="project-status" data-status={project.status}>
            {project.status === "live" ? "Live" : "Planned"}
          </span>
        </div>
      </div>
    </header>
  );
}
