"use client";

import { profile } from "@/lib/portfolioData";
import { useContactEmail } from "@/lib/useContactEmail";

function EmailLink() {
  const email = useContactEmail();
  if (!email) return null;
  return (
    <a href={email.href} className="site-btn site-btn-outline site-contact-email">
      {email.address}
    </a>
  );
}

export default function ContactSection() {
  return (
    <section id="contact" className="site-section">
      <h3 className="site-label">Contact</h3>
      <div className="site-actions">
        <EmailLink />
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="site-btn site-btn-outline">
          GitHub
        </a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="site-btn site-btn-outline">
          LinkedIn
        </a>
        <noscript>
          <p className="site-contact-note">Enable JavaScript to see the email.</p>
        </noscript>
      </div>
    </section>
  );
}
