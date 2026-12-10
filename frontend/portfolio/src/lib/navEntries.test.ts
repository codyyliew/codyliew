import { describe, expect, it } from "vitest";
import type { AuthUser } from "@/lib/authApi";
import { canSee, navEntries, visibleNavEntries, type NavEntry } from "./navEntries";

function entryAt(href: string): NavEntry {
  const entry = navEntries.find((candidate) => candidate.href === href);
  if (!entry) {
    throw new Error(`no nav entry for ${href}`);
  }
  return entry;
}

function userWithRoles(roles: Record<string, string>): AuthUser {
  return { id: "user-1", email: "user@example.com", roles };
}

const publicEntry = entryAt("/off-the-clock");
const timelineEntry = entryAt("/timeline");

describe("canSee", () => {
  it.each([
    ["loading", undefined],
    ["signed out", null],
    ["signed in without roles", userWithRoles({})],
    ["with a timeline role", userWithRoles({ timeline: "friend" })],
  ])("shows public entries to a viewer who is %s", (_label, viewer) => {
    expect(canSee(viewer, publicEntry)).toBe(true);
  });

  it.each(["friend", "admin"])("shows Timeline to a timeline %s", (role) => {
    expect(canSee(userWithRoles({ timeline: role }), timelineEntry)).toBe(true);
  });

  it.each([
    ["no user", null],
    ["a user with no role", userWithRoles({})],
    ["another app's role", userWithRoles({ letters: "admin" })],
    ["an unlisted timeline role", userWithRoles({ timeline: "viewer" })],
  ])("hides Timeline from %s", (_label, viewer) => {
    expect(canSee(viewer, timelineEntry)).toBe(false);
  });
});

describe("visibleNavEntries", () => {
  it("renders no gated entry while the current user is loading", () => {
    const visible = visibleNavEntries(undefined);
    expect(visible.every((entry) => entry.access.kind === "public")).toBe(true);
    expect(visible).not.toContain(timelineEntry);
  });

  it("keeps registry order for a viewer who can see every entry", () => {
    expect(visibleNavEntries(userWithRoles({ timeline: "admin" }))).toEqual(navEntries);
  });
});
