import { describe, expect, it } from "vitest";
import type { AuthUser } from "@/lib/authApi";
import { canSee, navEntries, visibleNavEntries, type NavEntry } from "./navEntries";

function userWithRoles(roles: Record<string, string>): AuthUser {
  return { id: "user-1", email: "user@example.com", roles };
}

function entryLabelled(label: string): NavEntry {
  const entry = navEntries.find((candidate) => candidate.kind === "link" && candidate.label === label);
  if (!entry) {
    throw new Error(`No nav entry labelled ${label}`);
  }
  return entry;
}

function visibleLabels(user: AuthUser | null | undefined): string[] {
  return visibleNavEntries(user).map((entry) => (entry.kind === "link" ? entry.label : "Projects"));
}

const publicEntries = navEntries.filter((entry) => entry.access.kind === "public");
const timeline = entryLabelled("Timeline");

describe("canSee", () => {
  it.each([
    ["no user", null],
    ["a loading user", undefined],
    ["a user with no role", userWithRoles({})],
  ])("shows every public entry to %s", (_, user) => {
    expect(publicEntries.length).toBeGreaterThan(0);
    for (const entry of publicEntries) {
      expect(canSee(user, entry)).toBe(true);
    }
  });

  it.each(["friend", "admin"])("shows Timeline to a timeline %s", (role) => {
    expect(canSee(userWithRoles({ timeline: role }), timeline)).toBe(true);
  });

  it.each([
    ["no user", null],
    ["a user with no role", userWithRoles({})],
    ["another app's role", userWithRoles({ letters: "admin" })],
    ["an unknown timeline role", userWithRoles({ timeline: "viewer" })],
  ])("hides Timeline from %s", (_, user) => {
    expect(canSee(user, timeline)).toBe(false);
  });
});

describe("visibleNavEntries", () => {
  it("renders no gated entry while the current user is loading", () => {
    expect(visibleLabels(undefined)).toEqual(["Home", "Projects", "Off the clock"]);
  });

  it("adds Timeline once a friend has loaded", () => {
    expect(visibleLabels(userWithRoles({ timeline: "friend" }))).toEqual([
      "Home",
      "Projects",
      "Off the clock",
      "Timeline",
    ]);
  });
});
