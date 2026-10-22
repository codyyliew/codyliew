"use client";

import Link from "next/link";
import { useLetters } from "@/lib/use-letters";
import LetterRow from "./LetterRow";

export default function HistoryList() {
  const { letters, nowMs, error, reload } = useLetters();

  if (error) {
    return (
      <div role="alert" className="error">
        <p>{error}</p>
        <button type="button" onClick={reload}>Retry</button>
      </div>
    );
  }
  if (letters === null) return <p className="hint">Loading…</p>;
  if (letters.length === 0) {
    return (
      <p>
        No letters yet. <Link href="/" className="link">Write one.</Link>
      </p>
    );
  }
  return (
    <ul className="letters">
      {letters.map((letter) => (
        <LetterRow key={letter.id} letter={letter} nowMs={nowMs} onChanged={reload} />
      ))}
    </ul>
  );
}
