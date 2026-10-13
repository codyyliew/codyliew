"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AnchorLink from "@/components/AnchorLink";
import { fetchCurrentUser } from "@/lib/authApi";

export default function SiteNav() {
  const pathname = usePathname();
  const [canSeeTimeline, setCanSeeTimeline] = useState(false);

  useEffect(() => {
    fetchCurrentUser()
      .catch(() => null)
      .then((user) => setCanSeeTimeline(user?.roles.timeline === "friend" || user?.roles.timeline === "admin"));
  }, []);

  const current = (href: string) => (pathname === href ? "page" : undefined);

  return (
    <nav className="site-nav">
      <div className="site-container site-nav-inner">
        <div className="site-nav-links">
          <Link href="/" aria-current={current("/")}>Home</Link>
          <AnchorLink id="projects" className="site-nav-anchor">Projects</AnchorLink>
          <Link href="/off-the-clock" aria-current={current("/off-the-clock")}>Off the clock</Link>
          {canSeeTimeline && (
            <Link href="/timeline" aria-current={current("/timeline")}>Timeline</Link>
          )}
        </div>
        <div className="site-nav-links site-nav-auth">
          <Link href="/login" aria-current={current("/login")}>Log in</Link>
          <Link href="/signup" aria-current={current("/signup")} className="site-nav-cta">
            Sign up
          </Link>
        </div>
      </div>
    </nav>
  );
}
