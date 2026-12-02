import { describe, expect, it } from "vitest";
import { toDeliverAt, toDeliverySlot } from "./deliver-at";

describe("toDeliverySlot", () => {
  it("zero-pads month, day, hour and minute", () => {
    expect(toDeliverySlot(new Date(2027, 0, 5, 7, 3))).toEqual({ date: "2027-01-05", time: "07:03" });
  });

  it("round-trips through toDeliverAt to the same minute", () => {
    const moment = new Date(2027, 11, 31, 23, 59, 42);
    const roundTrip = new Date(toDeliverAt(toDeliverySlot(moment)));
    expect(roundTrip.getTime()).toBe(new Date(2027, 11, 31, 23, 59).getTime());
  });
});
