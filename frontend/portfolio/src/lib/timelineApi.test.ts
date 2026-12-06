import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchCurrentUser } from "@/lib/authApi";
import { createEvent, fetchTimeline } from "./timelineApi";

vi.mock("@/lib/authApi", () => ({ fetchCurrentUser: vi.fn(async () => null) }));

function stubResponses(...statuses: number[]) {
  const fetchMock = vi.fn();
  for (const status of statuses) {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify([{ year: 2026, events: [] }]), { status }));
  }
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_TIMELINE_API_URL", "http://timeline.test");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("fetchTimeline", () => {
  it("returns the years without refreshing when the first call succeeds", async () => {
    const fetchMock = stubResponses(200);
    await expect(fetchTimeline()).resolves.toEqual([{ year: 2026, events: [] }]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchCurrentUser).not.toHaveBeenCalled();
  });

  it("refreshes the session once and retries after a 401", async () => {
    const fetchMock = stubResponses(401, 200);
    await expect(fetchTimeline()).resolves.toEqual([{ year: 2026, events: [] }]);
    expect(fetchCurrentUser).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    [401, "signed-out"],
    [403, "forbidden"],
  ])("reports %i after the retry as %s", async (status, expected) => {
    stubResponses(status, status);
    await expect(fetchTimeline()).resolves.toBe(expected);
  });

  it("throws on a server error", async () => {
    stubResponses(500);
    await expect(fetchTimeline()).rejects.toThrow("Could not load the timeline.");
  });

  it("fails fast when the API URL is not configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TIMELINE_API_URL", "");
    await expect(fetchTimeline()).rejects.toThrow("NEXT_PUBLIC_TIMELINE_API_URL is not set");
  });
});

describe("createEvent", () => {
  it("sends the event as JSON with cookies", async () => {
    const fetchMock = stubResponses(201);
    await createEvent({ year: 2026, title: "Joined", summary: "New role" });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://timeline.test/timeline/events",
      expect.objectContaining({ method: "POST", credentials: "include", body: '{"year":2026,"title":"Joined","summary":"New role"}' }),
    );
  });

  it("throws a user-facing message when the save fails", async () => {
    stubResponses(422, 422);
    await expect(createEvent({ year: 2026, title: "", summary: "" })).rejects.toThrow(/Could not save/);
  });
});
