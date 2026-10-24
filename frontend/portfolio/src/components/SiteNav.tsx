"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ProjectsDropdown from "@/components/ProjectsDropdown";
import ThemeToggle from "@/components/ThemeToggle";
import UserMenu from "@/components/UserMenu";
import { fetchCurrentUser, type AuthUser } from "@/lib/authApi";

export default function SiteNav() {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);

  useEffect(() => {
    fetchCurrentUser()
      .catch(() => null)
      .then(setUser);
  }, []);

  const canSeeTimeline = user?.roles.timeline === "friend" || user?.roles.timeline === "admin";

  const current = (href: string) => (pathname === href ? "page" : undefined);
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const authHref = (href: string) =>
    isAuthPage ? href : `${href}?next=${encodeURIComponent(pathname)}`;

  return (
    <nav className="site-nav">
      <div className="site-container site-nav-inner">
        <div className="site-nav-links">
          <Link href="/" aria-current={current("/")}>Home</Link>
          <ProjectsDropdown pathname={pathname} />
          <Link href="/off-the-clock" aria-current={current("/off-the-clock")}>Off the clock</Link>
          {canSeeTimeline && (
            <Link href="/timeline" aria-current={current("/timeline")}>Timeline</Link>
          )}
        </div>
        <div className="site-nav-links site-nav-auth">
          <ThemeToggle />
          {user && <UserMenu user={user} />}
          {user === null && (
            <>
              <Link href={authHref("/login")} aria-current={current("/login")}>Log in</Link>
              <Link href={authHref("/signup")} aria-current={current("/signup")} className="site-nav-cta">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
