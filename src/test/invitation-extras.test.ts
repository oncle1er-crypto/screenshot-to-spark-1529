import { describe, expect, it } from "vitest";
import { countdown, parseYouTubeId } from "@/lib/invitation-extras";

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

describe("parseYouTubeId", () => {
  it("reconnaît les formats YouTube courants", () => {
    expect(parseYouTubeId("https://www.youtube.com/watch?v=abc123XYZ_-")).toBe("abc123XYZ_-");
    expect(parseYouTubeId("https://youtu.be/abc123XYZ_-")).toBe("abc123XYZ_-");
    expect(parseYouTubeId("https://www.youtube.com/shorts/abc123XYZ_-")).toBe("abc123XYZ_-");
    expect(parseYouTubeId("https://www.youtube-nocookie.com/embed/abc123XYZ_-")).toBe("abc123XYZ_-");
  });
  it("rejette les liens non YouTube ou invalides", () => {
    expect(parseYouTubeId("https://example.com/piano.mp3")).toBeNull();
    expect(parseYouTubeId("pas une url")).toBeNull();
    expect(parseYouTubeId("https://www.youtube.com/watch")).toBeNull();
  });
});
