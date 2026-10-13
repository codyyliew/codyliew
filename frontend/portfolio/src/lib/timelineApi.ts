import { fetchCurrentUser } from "@/lib/authApi";

export type TimelineEvent = { id: string; year: number; title: string; summary: string };
export type EventInput = Omit<TimelineEvent, "id">;
export type TimelineYear = { year: number; events: TimelineEvent[] };
export type TimelineResult = TimelineYear[] | "signed-out" | "forbidden";

function timelineUrl(path: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_TIMELINE_API_URL;
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_TIMELINE_API_URL is not set");
  }
  return `${baseUrl}${path}`;
}

async function requestWithRefresh(path: string, init: RequestInit): Promise<Response> {
  const response = await fetch(timelineUrl(path), { ...init, credentials: "include" });
  if (response.status !== 401 && response.status !== 403) {
    return response;
  }
  await fetchCurrentUser().catch(() => null);
  return fetch(timelineUrl(path), { ...init, credentials: "include" });
}

export async function fetchTimeline(): Promise<TimelineResult> {
  const response = await requestWithRefresh("/timeline", {});
  if (response.status === 401) {
    return "signed-out";
  }
  if (response.status === 403) {
    return "forbidden";
  }
  if (!response.ok) {
    throw new Error("Could not load the timeline.");
  }
  return response.json();
}

async function sendEvent(
  method: "POST" | "PUT" | "DELETE",
  path: string,
  input?: EventInput,
): Promise<void> {
  const response = await requestWithRefresh(path, {
    method,
    headers: input ? { "Content-Type": "application/json" } : undefined,
    body: input ? JSON.stringify(input) : undefined,
  });
  if (!response.ok) {
    throw new Error("Could not save the change. Check the fields and try again.");
  }
}

export const createEvent = (input: EventInput) => sendEvent("POST", "/timeline/events", input);

export const updateEvent = (id: string, input: EventInput) =>
  sendEvent("PUT", `/timeline/events/${id}`, input);

export const deleteEvent = (id: string) => sendEvent("DELETE", `/timeline/events/${id}`);
