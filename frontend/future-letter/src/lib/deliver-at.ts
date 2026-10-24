export type DeliverySlot = { date: string; time: string };

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDeliverySlot(moment: Date): DeliverySlot {
  return {
    date: `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`,
    time: `${pad(moment.getHours())}:${pad(moment.getMinutes())}`,
  };
}

export function formatSlot(slot: DeliverySlot): string {
  return new Date(`${slot.date}T${slot.time}`).toLocaleString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toDeliverAt(slot: DeliverySlot): string {
  return new Date(`${slot.date}T${slot.time}`).toISOString();
}

export function dateMonthsFromNow(months: number): string {
  const target = new Date();
  target.setMonth(target.getMonth() + months);
  return toDeliverySlot(target).date;
}
