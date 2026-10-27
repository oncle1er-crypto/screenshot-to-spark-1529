import { describe, expect, it } from "vitest";
import { cleanAdvisorInput, youtubeSearchUrl } from "@/lib/music-advice";

describe("music advisor helpers", () => {
  it("rejects missing event type or mood", () => {
    expect(cleanAdvisorInput({ eventType: "Mariage", mood: "  " })).toBeNull();
    expect(cleanAdvisorInput({ eventType: "", mood: "Chic" })).toBeNull();
  });
  it("trims and caps the mood at 200 chars", () => {
    const r = cleanAdvisorInput({ eventType: " Dot ", mood: "x".repeat(300) });
    expect(r?.eventType).toBe("Dot");
    expect(r?.mood.length).toBe(200);
  });
  it("builds an encoded YouTube search link", () => {
    expect(youtubeSearchUrl("piano & violon")).toBe("https://www.youtube.com/results?search_query=piano%20%26%20violon");
  });
});
