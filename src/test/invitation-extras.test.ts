import { describe, expect, it } from "vitest";
import { countdown } from "@/lib/invitation-extras";

describe("countdown", () => {
  it("splits remaining time into days/hours/minutes/seconds", () => {
    const now = new Date("2027-02-10T12:00:00");
    const target = new Date("2027-02-14T16:30:15");
    expect(countdown(target, now)).toEqual({ days: 4, hours: 4, minutes: 30, seconds: 15, past: false });
  });
  it("is zero and past once the event has started", () => {
    expect(countdown(new Date("2027-01-01"), new Date("2027-01-02")).past).toBe(true);
  });
});
