import { describe, expect, it } from "vitest";
import { eliteSections } from "@/lib/elite";
import { DEMO } from "@/lib/invitation";

describe("eliteSections", () => {
  it("masque le programme quand les hôtes le cachent", () => {
    expect(eliteSections({ ...DEMO, hidden: ["program"] }).program).toEqual([]);
  });
  it("reprend photos, réception et cadeaux visibles", () => {
    const s = eliteSections({ ...DEMO, photos: ["https://x/a.jpg", " "], receptionPlace: "Villa", receptionAddress: "Cocody" });
    expect(s.photos).toEqual(["https://x/a.jpg"]);
    expect(s.reception).toBe("Villa — Cocody");
    expect(s.payments).toHaveLength(2);
  });
  it("masque photos, cadeaux, réponse et livre d'or", () => {
    const s = eliteSections({ ...DEMO, photos: ["a"], hidden: ["photos", "gift", "rsvp", "guestbook"] });
    expect([s.photos.length, s.payments.length, s.giftNote, s.rsvp, s.guestbook]).toEqual([0, 0, "", false, false]);
  });
  it("active la musique seulement si une piste est fournie", () => {
    expect(eliteSections(DEMO).music?.url).toBeTruthy();
    expect(eliteSections({ ...DEMO, music: { enabled: true, url: "", volume: 0.2 } }).music).toBeNull();
  });
});
