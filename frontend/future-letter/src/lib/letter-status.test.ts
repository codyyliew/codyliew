import { describe, expect, it } from "vitest";
import type { Letter } from "./letters-api";
import { describeStatus, formatCountdown } from "./letter-status";

const NOW = Date.parse("2026-12-01T10:00:00Z");

function makeLetter(overrides: Partial<Letter>): Letter {
  return {
    id: "l1",
    recipient: "me@example.com",
    subject: "Hello",
    body: "Hi",
    deliver_at: "2027-12-01T10:00:00Z",
    timezone: "UTC",
    status: "pending",
    created_at: "2026-12-01T09:50:00Z",
    editable_until: "2026-12-01T10:20:00Z",
    ...overrides,
  };
}

describe("formatCountdown", () => {
  it.each([
    [0, "0:00"],
    [9, "0:09"],
    [60, "1:00"],
    [1799, "29:59"],
  ])("formats %i seconds as %s", (seconds, expected) => {
    expect(formatCountdown(seconds)).toBe(expected);
  });
});

describe("describeStatus", () => {
  it("keeps a pending letter editable while its window is open", () => {
    expect(describeStatus(makeLetter({}), NOW)).toEqual({ label: "Seals in 20:00", isEditable: true });
  });

  it("rounds a partial second up so the last second still counts down", () => {
    const view = describeStatus(makeLetter({ editable_until: "2026-12-01T10:00:00.400Z" }), NOW);
    expect(view).toEqual({ label: "Seals in 0:01", isEditable: true });
  });

  it("seals a pending letter once its window has passed", () => {
    const view = describeStatus(makeLetter({ editable_until: "2026-12-01T10:00:00Z" }), NOW);
    expect(view).toEqual({ label: "Sealed", isEditable: false });
  });

  it.each([
    ["sent", "Delivered"],
    ["failed", "Failed"],
    ["queued", "Sealed"],
  ] as const)("shows %s letters as %s and never editable, even inside the window", (status, label) => {
    expect(describeStatus(makeLetter({ status }), NOW)).toEqual({ label, isEditable: false });
  });
});
