"use client";

import { useState } from "react";
import TimelineEventForm from "@/components/TimelineEventForm";
import {
  deleteEvent,
  updateEvent,
  type EventInput,
  type TimelineEvent,
  type TimelineYear,
} from "@/lib/timelineApi";

type TimelineYearsProps = {
  years: TimelineYear[];
  isAdmin: boolean;
  onChanged: () => Promise<void>;
};

function EventActions({
  onEdit,
  onDelete,
}: { onEdit: () => void; onDelete: () => Promise<void> }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleConfirm() {
    try {
      await onDelete();
    } catch {
      setErrorMessage("Could not delete. Try again.");
      setIsConfirming(false);
    }
  }

  return (
    <div className="timeline-event-actions">
      <button type="button" onClick={onEdit}>Edit</button>
      {isConfirming ? (
        <>
          <button type="button" onClick={() => void handleConfirm()}>Confirm delete</button>
          <button type="button" onClick={() => setIsConfirming(false)}>Keep</button>
        </>
      ) : (
        <button type="button" onClick={() => setIsConfirming(true)}>Delete</button>
      )}
      {errorMessage && <span role="alert">{errorMessage}</span>}
    </div>
  );
}

function TimelineEventItem({
  event,
  isAdmin,
  onChanged,
}: { event: TimelineEvent; isAdmin: boolean; onChanged: () => Promise<void> }) {
  const [isEditing, setIsEditing] = useState(false);

  async function handleSave(input: EventInput) {
    await updateEvent(event.id, input);
    setIsEditing(false);
    await onChanged();
  }

  async function handleDelete() {
    await deleteEvent(event.id);
    await onChanged();
  }

  if (isEditing) {
    return (
      <li>
        <TimelineEventForm initial={event} submitLabel="Save" onSubmit={handleSave}
          onCancel={() => setIsEditing(false)} />
      </li>
    );
  }
  return (
    <li>
      <h3>{event.title}</h3>
      <p className="timeline-event-summary">{event.summary}</p>
      {isAdmin && <EventActions onEdit={() => setIsEditing(true)} onDelete={handleDelete} />}
    </li>
  );
}

export default function TimelineYears({ years, isAdmin, onChanged }: TimelineYearsProps) {
  return (
    <section className="timeline-years">
      {years.map((entry) => (
        <article key={entry.year} className="timeline-year">
          <h2 className="timeline-year-label">{entry.year}</h2>
          <ul className="timeline-events">
            {entry.events.map((event) => (
              <TimelineEventItem key={event.id} event={event} isAdmin={isAdmin}
                onChanged={onChanged} />
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
