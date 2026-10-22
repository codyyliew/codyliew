"use client";

import { useEffect, useRef, useState } from "react";

type UserMenuProps = { email: string; portfolioUrl: string };

function initialsOf(email: string): string {
  const words = email.split("@")[0].split(/[._-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
}

function useDismiss(isOpen: boolean, dismiss: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const dismissOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        dismiss();
      }
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      }
    };
    document.addEventListener("mousedown", dismissOnOutsideClick);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("mousedown", dismissOnOutsideClick);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [isOpen, dismiss]);

  return containerRef;
}

export default function UserMenu({ email, portfolioUrl }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useDismiss(isOpen, () => setIsOpen(false));

  return (
    <div className="user-menu" ref={containerRef}>
      <button
        type="button"
        className="user-menu-avatar"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {initialsOf(email)}
      </button>
      {isOpen && (
        <div className="user-menu-panel" role="menu">
          <p className="user-menu-email">{email}</p>
          <a href={portfolioUrl} role="menuitem" className="user-menu-item">
            Cody Liew&apos;s portfolio
          </a>
        </div>
      )}
    </div>
  );
}
