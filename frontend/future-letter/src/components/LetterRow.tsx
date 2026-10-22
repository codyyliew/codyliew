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
      <li className="card">
        <ComposeForm letter={letter} onSaved={finishEditing} onDismiss={() => setIsEditing(false)} />
      </li>
    );
  }

  return (
    <li className="card">
      <div className="row spread">
        <strong>To: {letter.recipient}</strong>
        <span className="hint">Arrives {formatArrival(letter)}</span>
      </div>
      <p className="letter-body">{letter.body}</p>
      <div className="row spread">
        <span className="status">{status.label}</span>
        {status.isEditable && (
          <LetterActions letterId={letter.id} onEdit={() => setIsEditing(true)} onCancelled={onChanged} />
        )}
      </div>
    </li>
  );
}
