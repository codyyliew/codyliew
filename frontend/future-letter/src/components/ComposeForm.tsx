"use client";

import type { FormEvent } from "react";
import type { Letter } from "@/lib/letters-api";
import { useLetterForm } from "@/lib/use-letter-form";
import DeliveryFields from "./DeliveryFields";

const MAX_BODY_LENGTH = 20_000;
const MAX_SUBJECT_LENGTH = 200;

type Props = { letter?: Letter; onSaved: () => void; onDismiss?: () => void };

export default function ComposeForm({ letter, onSaved, onDismiss }: Props) {
  const { fields, timezone, error, isSending, updateField, submit } = useLetterForm(letter, onSaved);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit();
  }

  return (
    <form className="compose" onSubmit={handleSubmit}>
      <label className="field">
        <span>To</span>
        <input type="email" required value={fields.recipient} onChange={(event) => updateField("recipient", event.target.value)} />
      </label>
      <label className="field">
        <span>Subject</span>
        <input type="text" required maxLength={MAX_SUBJECT_LENGTH} value={fields.subject} onChange={(event) => updateField("subject", event.target.value)} />
      </label>
      <DeliveryFields date={fields.date} time={fields.time} timezone={timezone} onChange={updateField} />
      <label className="field">
        <span>Letter</span>
        <textarea required rows={10} maxLength={MAX_BODY_LENGTH} value={fields.body} onChange={(event) => updateField("body", event.target.value)} />
        <span className="hint">{fields.body.length} / {MAX_BODY_LENGTH}</span>
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="row">
        <button type="submit" className="primary" disabled={isSending || timezone === ""}>
          {letter ? "Save changes" : "Seal & schedule"}
        </button>
        {onDismiss && <button type="button" onClick={onDismiss}>Discard changes</button>}
      </div>
      {!letter && <p className="hint">You can edit or cancel for 30 minutes after sealing.</p>}
    </form>
  );
}
