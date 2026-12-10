import ContactSection from "@/components/ContactSection";
import HomeHero from "@/components/HomeHero";
import ProductsSection from "@/components/ProductsSection";
import SkillsSection from "@/components/SkillsSection";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <SkillsSection />
      <ProductsSection />
      <ContactSection />
    </>
  );
}
