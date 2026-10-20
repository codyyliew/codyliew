"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchCurrentUser, type AuthUser } from "@/lib/authApi";
import type { Project } from "@/lib/portfolioData";

export default function TryItButton({ project }: { project: Project }) {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);

  useEffect(() => {
    fetchCurrentUser()
      .catch(() => null)
      .then(setUser);
  }, []);

  if (project.status === "planned" || !project.liveUrl) {
    return <button type="button" className="site-btn site-btn-primary" disabled>Coming soon</button>;
  }
  if (user === undefined) {
    return <button type="button" className="site-btn site-btn-primary" disabled>Try it out</button>;
  }
  if (project.requiresLogin && user === null) {
    const loginHref = `/login?next=${encodeURIComponent(project.liveUrl)}`;
    return <Link href={loginHref} className="site-btn site-btn-primary">Log in to try it</Link>;
  }
  return (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="site-btn site-btn-primary">
      Try it out ↗
    </a>
  );
}
