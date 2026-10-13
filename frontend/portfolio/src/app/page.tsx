import HomeHero from "@/components/HomeHero";
import ProductsSection from "@/components/ProductsSection";
import ProjectsSection from "@/components/ProjectsSection";
import SkillsSection from "@/components/SkillsSection";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <SkillsSection />
      <ProductsSection />
      <ProjectsSection />
    </>
  );
}
