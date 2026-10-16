"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { signOut, type AuthUser } from "@/lib/authApi";

function initialsOf(email: string): string {
  const localPart = email.split("@")[0];
  const words = localPart.split(/[._-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : localPart.slice(0, 2);
  return letters.toUpperCase();
}

function useDismiss(ref: RefObject<HTMLElement | null>, isOpen: boolean, dismiss: () => void) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function dismissOnOutsideClick(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) {
        dismiss();
      }
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        dismiss();
      }
    }
    document.addEventListener("mousedown", dismissOnOutsideClick);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("mousedown", dismissOnOutsideClick);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [ref, isOpen, dismiss]);
}

export default function UserMenu({ user }: { user: AuthUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useDismiss(containerRef, isOpen, () => setIsOpen(false));

  async function handleSignOut() {
    await signOut().catch(() => undefined);
    window.location.href = "/";
  }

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
        {initialsOf(user.email)}
      </button>
      {isOpen && (
        <div className="user-menu-panel" role="menu">
          <p className="user-menu-email">{user.email}</p>
          <button type="button" role="menuitem" className="user-menu-item" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
