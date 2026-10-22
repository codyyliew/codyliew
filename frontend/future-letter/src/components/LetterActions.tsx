"use client";

import { useState } from "react";
import { cancelLetter, describeFailure } from "@/lib/letters-api";

type Props = { letterId: string; onEdit: () => void; onCancelled: () => void };

export default function LetterActions({ letterId, onEdit, onCancelled }: Props) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel() {
    try {
      await cancelLetter(letterId);
      onCancelled();
    } catch (failure) {
      setError(describeFailure(failure));
      setIsConfirming(false);
    }
  }

  return (
    <div className="row">
      {error && <span role="alert" className="error">{error}</span>}
      {isConfirming ? (
        <>
          <span>Cancel this letter?</span>
          <button type="button" className="danger" onClick={handleCancel}>Yes, cancel</button>
          <button type="button" onClick={() => setIsConfirming(false)}>Keep</button>
        </>
      ) : (
        <>
          <button type="button" onClick={onEdit}>Edit</button>
          <button type="button" onClick={() => setIsConfirming(true)}>Cancel letter</button>
        </>
      )}
    </div>
  );
}
