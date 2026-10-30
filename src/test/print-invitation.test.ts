import { describe, expect, it } from "vitest";
import { DEMO } from "@/lib/invitation";
import { printContent } from "@/lib/print-invitation";

describe("complete printed invitation", () => {
  it("keeps every photo, not only the first four", () => {
    const photos = Array.from({ length: 8 }, (_, i) => `photo-${i}.jpg`);
    expect(printContent({ ...DEMO, photos }).photos).toEqual(photos);
  });
  it("omits sections hidden in the preview", () => {
    const result = printContent({ ...DEMO, photos: ["photo.jpg"], receptionPlace: "Salle", hidden: ["photos", "program", "gift", "reception", "rsvp", "guestbook"] });
    expect(result.photos).toEqual([]);
    expect(result.program).toEqual([]);
    expect(result.payments).toEqual([]);
    expect(result.inv.receptionPlace).toBe("");
    expect(result.rsvp).toBe(false);
    expect(result.guestbook).toBe(false);
  });
});