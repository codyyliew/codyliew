import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Off the clock | Cody Liew",
  description: "The person behind the work.",
};

export default function OffTheClockPage() {
  return (
    <section className="site-section">
      <h3 className="site-label">Outside of work</h3>
      <p className="site-hint">Nothing here is about work. This is just me.</p>
      <div className="site-grid">
        <div className="site-card">
          <p className="site-card-kicker">Currently into</p>
          <p className="site-card-body">Coming soon.</p>
        </div>
      </div>
    </section>
  );
}
