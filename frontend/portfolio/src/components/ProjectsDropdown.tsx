import Link from "next/link";
import { projects } from "@/lib/portfolioData";

export default function ProjectsDropdown({ pathname }: { pathname: string }) {
  return (
    <div className="site-nav-dropdown">
      <button type="button" className="site-nav-dropdown-trigger" aria-haspopup="true">
        Projects
      </button>
      <div className="site-nav-dropdown-panel">
        {projects.map((project) => {
          const href = `/projects/${project.slug}`;
          return (
            <Link key={project.slug} href={href} aria-current={pathname === href ? "page" : undefined}>
              {project.name}
              {project.status === "planned" && <span className="site-nav-badge">Planned</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
