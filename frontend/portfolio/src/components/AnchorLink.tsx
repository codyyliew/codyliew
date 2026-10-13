"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

type AnchorLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { id: string };

export default function AnchorLink({ id, ...props }: AnchorLinkProps) {
  const pathname = usePathname();

  function scrollToSection(event: MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(id);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (pathname !== "/" || !target || modified) {
      return;
    }
    event.preventDefault();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    window.history.replaceState(null, "", `/#${id}`);
  }

  return <Link href={`/#${id}`} onClick={scrollToSection} {...props} />;
}
