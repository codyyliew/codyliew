import type { Project } from "@/lib/portfolioData";

export default function ProjectFacts({ project }: { project: Project }) {
  const facts = [
    { label: "Status", value: project.status === "live" ? "Live" : "Planned" },
    { label: "Stack", value: `${project.stack.length} technologies` },
    { label: "Access", value: project.requiresLogin ? "Login required" : "Open" },
  ];
  return (
    <dl className="project-facts">
      {facts.map((fact) => (
        <div key={fact.label} className="project-fact">
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
