"use client";

import { useState } from "react";
import { describeStatus, formatArrival } from "@/lib/letter-status";
import type { Letter } from "@/lib/letters-api";
import ComposeForm from "./ComposeForm";
import LetterActions from "./LetterActions";

type Props = { letter: Letter; nowMs: number; onChanged: () => void };

export default function LetterRow({ letter, nowMs, onChanged }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const status = describeStatus(letter, nowMs);

  if (isEditing) {
    const finishEditing = () => {
      setIsEditing(false);
      onChanged();
    };
    return (
      <li className="card" data-state="open">
        <ComposeForm letter={letter} onSaved={finishEditing} onDismiss={() => setIsEditing(false)} />
      </li>
    );
  }

  const state = status.isEditable ? "open" : letter.status;

  return (
    <li className="card" data-state={state}>
      <div className="row spread">
        <strong className="recipient">To {letter.recipient}</strong>
        <span className="hint">Arrives {formatArrival(letter)}</span>
      </div>
      <p className="letter-subject">{letter.subject}</p>
      <p className="letter-body">{letter.body}</p>
      <div className="row spread">
        <span className="status" data-state={state}>{status.label}</span>
        {status.isEditable && (
          <LetterActions letterId={letter.id} onEdit={() => setIsEditing(true)} onCancelled={onChanged} />
        )}
      </div>
    </li>
  );
}
