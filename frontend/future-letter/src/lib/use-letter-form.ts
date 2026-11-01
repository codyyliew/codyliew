import { useState } from "react";
import { toDeliverAt, toDeliverySlot } from "./deliver-at";
import { createLetter, describeFailure, updateLetter, type Letter } from "./letters-api";
import { useBrowserTimeZone } from "./use-browser-time-zone";

export type LetterFields = {
  recipient: string;
  subject: string;
  body: string;
  date: string;
  time: string;
};

const DEFAULT_TIME = "09:00";
const DEFAULT_SUBJECT = "A letter from your past self";

function initialFields(letter: Letter | undefined): LetterFields {
  if (!letter) return { recipient: "", subject: DEFAULT_SUBJECT, body: "", date: "", time: DEFAULT_TIME };
  const { date, time } = toDeliverySlot(new Date(letter.deliver_at));
  return { recipient: letter.recipient, subject: letter.subject, body: letter.body, date, time };
}

export function useLetterForm(letter: Letter | undefined, onSaved: () => void) {
  const timezone = useBrowserTimeZone();
  const [fields, setFields] = useState(() => initialFields(letter));
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  function updateField(name: keyof LetterFields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function submit() {
    setIsSending(true);
    setError(null);
    const draft = {
      recipient: fields.recipient,
      subject: fields.subject,
      body: fields.body,
      deliver_at: toDeliverAt(fields),
      timezone,
    };
    try {
      await (letter ? updateLetter(letter.id, draft) : createLetter(draft));
      onSaved();
    } catch (failure) {
      setError(describeFailure(failure));
      setIsSending(false);
    }
  }

  return { fields, timezone, error, isSending, updateField, submit };
}
