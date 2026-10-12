import Image from "next/image";
import ContactMenu from "@/components/ContactMenu";
import { profile } from "@/lib/portfolioData";

export default function HomeHero() {
  return (
    <section className="site-hero">
      <div className="site-hero-text">
        <h1>{profile.name}</h1>
        <p className="site-summary">{profile.summary}</p>
        <div className="site-actions">
          <ContactMenu />
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="site-btn site-btn-outline">
            Resume
          </a>
        </div>
      </div>
      <Image
        src="/profile.jpg"
        alt={profile.name}
        width={256}
        height={341}
        className="site-photo"
        priority
      />
    </section>
  );
}
