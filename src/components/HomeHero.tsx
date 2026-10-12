import Image from "next/image";
import AnchorLink from "@/components/AnchorLink";
import { profile } from "@/lib/portfolioData";

export default function HomeHero() {
  return (
    <section className="site-hero">
      <div className="site-hero-text">
        <h1>{profile.name}</h1>
        <h2>{profile.title}</h2>
        <p className="site-summary">{profile.summary}</p>
        <div className="site-actions">
          <AnchorLink id="experience" className="site-btn site-btn-primary">View Work</AnchorLink>
          <a href={`mailto:${profile.email}`} className="site-btn site-btn-outline">Get in Touch</a>
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="site-btn site-btn-muted">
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
