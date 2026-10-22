import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { projects } from "@/lib/portfolioData";

const CLOSE_DELAY_MS = 200;

function useHoverMenu() {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const show = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };
  const hideNow = () => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  return { open, show, hideSoon, hideNow };
}

export default function ProjectsDropdown({ pathname }: { pathname: string }) {
  const { open, show, hideSoon, hideNow } = useHoverMenu();

  return (
    <div
      className="site-nav-dropdown"
      data-open={open}
      onMouseEnter={show}
      onMouseLeave={hideSoon}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hideSoon();
      }}
    >
      <button type="button" className="site-nav-dropdown-trigger" aria-haspopup="true" aria-expanded={open}>
        Projects
      </button>
      <div className="site-nav-dropdown-panel">
        {projects.map((project) => {
          const href = `/projects/${project.slug}`;
          return (
            <Link
              key={project.slug}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={hideNow}
            >
              {project.name}
              {project.status === "planned" && <span className="site-nav-badge">Planned</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
