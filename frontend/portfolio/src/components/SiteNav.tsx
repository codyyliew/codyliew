"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ProjectsDropdown from "@/components/ProjectsDropdown";
import ThemeToggle from "@/components/ThemeToggle";
import UserMenu from "@/components/UserMenu";
import { fetchCurrentUser, type AuthUser } from "@/lib/authApi";
import { visibleNavEntries, type NavEntry } from "@/lib/navEntries";

function NavEntryLink({ entry, pathname }: { entry: NavEntry; pathname: string }) {
  if (entry.kind === "projects") {
    return <ProjectsDropdown pathname={pathname} />;
  }
  return (
    <Link href={entry.href} aria-current={pathname === entry.href ? "page" : undefined}>
      {entry.label}
    </Link>
  );
}

export default function SiteNav() {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);

  useEffect(() => {
    fetchCurrentUser()
      .catch(() => null)
      .then(setUser);
  }, []);

  const current = (href: string) => (pathname === href ? "page" : undefined);
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const authHref = (href: string) =>
    isAuthPage ? href : `${href}?next=${encodeURIComponent(pathname)}`;

  return (
    <nav className="site-nav">
      <div className="site-container site-nav-inner">
        <div className="site-nav-links">
          {visibleNavEntries(user).map((entry) => (
            <NavEntryLink key={entry.kind === "link" ? entry.href : entry.kind} entry={entry} pathname={pathname} />
          ))}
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
