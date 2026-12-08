import type { AuthUser } from "@/lib/authApi";

export type NavAccess =
  | { kind: "public" }
  | { kind: "role"; app: string; allowedRoles: readonly string[] };

export type NavEntry = { href: string; label: string; access: NavAccess };

export type NavViewer = AuthUser | null | undefined;

export const navEntries: readonly NavEntry[] = [
  { href: "/off-the-clock", label: "Off the clock", access: { kind: "public" } },
  {
    href: "/timeline",
    label: "Timeline",
    access: { kind: "role", app: "timeline", allowedRoles: ["friend", "admin"] },
  },
];

export function canSee(viewer: NavViewer, entry: NavEntry): boolean {
  const { access } = entry;
  if (access.kind === "public") {
    return true;
  }
  const role = viewer?.roles[access.app];
  return role !== undefined && access.allowedRoles.includes(role);
}

export function visibleNavEntries(
  viewer: NavViewer,
  entries: readonly NavEntry[] = navEntries,
): NavEntry[] {
  return entries.filter((entry) => canSee(viewer, entry));
}
