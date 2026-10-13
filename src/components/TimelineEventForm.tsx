"use client";

import { useState, type FormEvent } from "react";
import type { EventInput } from "@/lib/timelineApi";

type TimelineEventFormProps = {
  initial: EventInput;
  submitLabel: string;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel?: () => void;
};

type EventFieldsProps = {
  year: string;
  title: string;
  summary: string;
  onYearChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onSummaryChange: (value: string) => void;
};

function EventFields(props: EventFieldsProps) {
  return (
    <>
      <label className="auth-field">
        Year
        <input required type="number" min={1900} max={2200} value={props.year}
          onChange={(event) => props.onYearChange(event.target.value)} />
      </label>
      <label className="auth-field">
        Title
        <input required maxLength={200} value={props.title}
          onChange={(event) => props.onTitleChange(event.target.value)} />
      </label>
      <label className="auth-field">
        Summary
        <textarea rows={3} maxLength={2000} value={props.summary}
          onChange={(event) => props.onSummaryChange(event.target.value)} />
      </label>
    </>
  );
}

type FormActionsProps = {
  submitLabel: string;
  isSubmitting: boolean;
  onCancel?: () => void;
};

function FormActions({ submitLabel, isSubmitting, onCancel }: FormActionsProps) {
  return (
    <div className="timeline-form-actions">
      <button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : submitLabel}
      </button>
      {onCancel && (
        <button type="button" className="auth-submit auth-submit-outline" onClick={onCancel}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default function TimelineEventForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: TimelineEventFormProps) {
  const [year, setYear] = useState(String(initial.year));
  const [title, setTitle] = useState(initial.title);
  const [summary, setSummary] = useState(initial.summary);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onSubmit({ year: Number(year), title, summary });
      if (!onCancel) {
        setTitle("");
        setSummary("");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Request failed. Try again.");
    }
    setIsSubmitting(false);
  }

  return (
    <form className="timeline-form" onSubmit={handleSubmit}>
      <EventFields year={year} title={title} summary={summary} onYearChange={setYear}
        onTitleChange={setTitle} onSummaryChange={setSummary} />
      {errorMessage && <p role="alert" className="auth-error">{errorMessage}</p>}
      <FormActions submitLabel={submitLabel} isSubmitting={isSubmitting} onCancel={onCancel} />
    </form>
  );
}
