"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import UserMenu from "@/components/UserMenu";

type SiteNavProps = { portfolioUrl: string; email: string | null };

export default function SiteNav({ portfolioUrl, email }: SiteNavProps) {
  const pathname = usePathname();

  return (
    <nav className="site-nav">
      <div className="site-nav-inner">
        <Link href="/" className="site-nav-brand">
          <Image src="/icon.png" alt="" width={32} height={32} />
          <span>msg for the future</span>
        </Link>
        <div className="site-nav-links">
          <Link href="/history" aria-current={pathname === "/history" ? "page" : undefined}>
            History
          </Link>
          <ThemeToggle />
          {email && <UserMenu email={email} portfolioUrl={portfolioUrl} />}
        </div>
      </div>
    </nav>
  );
}
