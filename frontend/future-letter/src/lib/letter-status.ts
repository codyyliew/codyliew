import type { Letter } from "./letters-api";

export type StatusView = { label: string; isEditable: boolean };

export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function describeStatus(letter: Letter, nowMs: number): StatusView {
  const secondsLeft = Math.ceil((Date.parse(letter.editable_until) - nowMs) / 1000);
  if (letter.status === "sent") return { label: "Delivered", isEditable: false };
  if (letter.status === "failed") return { label: "Failed", isEditable: false };
  if (letter.status === "pending" && secondsLeft > 0) {
    return { label: `Seals in ${formatCountdown(secondsLeft)}`, isEditable: true };
  }
  return { label: "Sealed", isEditable: false };
}

export function formatArrival(letter: Letter): string {
  return new Date(letter.deliver_at).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: letter.timezone,
    timeZoneName: "short",
  });
}
