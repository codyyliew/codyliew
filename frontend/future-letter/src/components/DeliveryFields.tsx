"use client";

import { dateMonthsFromNow, formatSlot } from "@/lib/deliver-at";
import type { LetterFields } from "@/lib/use-letter-form";

const QUICK_PICKS = [
  { label: "1 year", months: 12 },
  { label: "3 years", months: 36 },
  { label: "5 years", months: 60 },
  { label: "10 years", months: 120 },
];

type Props = {
  date: string;
  time: string;
  timezone: string;
  onChange: (name: keyof LetterFields, value: string) => void;
};

export default function DeliveryFields({ date, time, timezone, onChange }: Props) {
  const isReady = timezone !== "";

  return (
    <fieldset className="field">
      <legend>Deliver on</legend>
      <div className="row">
        <input type="date" aria-label="Date" required value={date} onChange={(event) => onChange("date", event.target.value)} />
        <input type="time" aria-label="Time" required value={time} onChange={(event) => onChange("time", event.target.value)} />
        <span className="hint">{timezone}</span>
      </div>
      <div className="row">
        {QUICK_PICKS.map((pick) => (
          <button
            key={pick.label}
            type="button"
            className="chip"
            aria-pressed={isReady && dateMonthsFromNow(pick.months) === date}
            onClick={() => onChange("date", dateMonthsFromNow(pick.months))}
          >
            {pick.label}
          </button>
        ))}
      </div>
      {isReady && date && time && <p className="arrival">Arrives {formatSlot({ date, time })}</p>}
    </fieldset>
  );
}
