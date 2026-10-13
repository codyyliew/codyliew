"use client";

import TimelineEventForm from "@/components/TimelineEventForm";
import TimelineYears from "@/components/TimelineYears";
import { createEvent, type EventInput } from "@/lib/timelineApi";
import { useTimeline } from "@/lib/useTimeline";

export default function TimelinePanel() {
  const { state, isAdmin, reload } = useTimeline();

  async function handleCreate(input: EventInput) {
    await createEvent(input);
    await reload();
  }

  if (state === "loading") {
    return null;
  }
  if (state === "forbidden") {
    return <p className="timeline-message">This page is for friends only.</p>;
  }
  if (state === "error") {
    return <p className="timeline-message">Could not load the timeline. Try again later.</p>;
  }
  return (
    <>
      {isAdmin && (
        <TimelineEventForm initial={{ year: new Date().getFullYear(), title: "", summary: "" }}
          submitLabel="Add event" onSubmit={handleCreate} />
      )}
      {state.length === 0 && <p className="timeline-message">Nothing here yet.</p>}
      <TimelineYears years={state} isAdmin={isAdmin} onChanged={reload} />
    </>
  );
}
