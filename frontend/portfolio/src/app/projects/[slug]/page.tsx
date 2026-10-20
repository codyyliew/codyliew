import { notFound } from "next/navigation";
import ProjectFacts from "@/components/ProjectFacts";
import ProjectHero from "@/components/ProjectHero";
import { HowSection, LearnedSection, WhySection } from "@/components/ProjectSections";
import { projects } from "@/lib/portfolioData";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) {
    notFound();
  }

  return (
    <article className="project-page">
      <ProjectHero project={project} />
      <ProjectFacts project={project} />
      <WhySection project={project} />
      <LearnedSection project={project} />
      <HowSection project={project} />
    </article>
  );
}
