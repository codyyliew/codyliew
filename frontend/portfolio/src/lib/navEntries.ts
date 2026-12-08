import type { AuthUser } from "@/lib/authApi";

export type NavAccess = { kind: "public" } | { kind: "role"; app: string; allowedRoles: readonly string[] };

export type NavEntry = { kind: "link"; label: string; href: string; access: NavAccess } | { kind: "projects"; access: NavAccess };

export type CurrentUser = AuthUser | null | undefined;

const PUBLIC: NavAccess = { kind: "public" };

export const navEntries: readonly NavEntry[] = [
  { kind: "link", label: "Home", href: "/", access: PUBLIC },
  { kind: "projects", access: PUBLIC },
  { kind: "link", label: "Off the clock", href: "/off-the-clock", access: PUBLIC },
  {
    kind: "link",
    label: "Timeline",
    href: "/timeline",
    access: { kind: "role", app: "timeline", allowedRoles: ["friend", "admin"] },
  },
];

export function canSee(user: CurrentUser, entry: NavEntry): boolean {
  if (entry.access.kind === "public") {
    return true;
  }
  const role = user?.roles[entry.access.app];
  return role !== undefined && entry.access.allowedRoles.includes(role);
}

export function visibleNavEntries(user: CurrentUser, entries: readonly NavEntry[] = navEntries): NavEntry[] {
  return entries.filter((entry) => canSee(user, entry));
}
