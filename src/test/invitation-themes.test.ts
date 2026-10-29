import { describe, expect, it } from "vitest";
import { PREMIUM_THEMES, THEMES, clampVolume, decodeInvitation, encodeInvitation, isPremiumTheme, DEMO } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";

describe("theme tiers", () => {
  it("marks exactly royal, romantique, jardin, atelier, kraft, polaroid and afrique as premium", () => {
    expect(PREMIUM_THEMES).toEqual(["royal", "romantique", "jardin", "atelier", "kraft", "polaroid", "afrique"]);
  });

  it("gives every premium theme decorative artwork", () => {
    for (const id of PREMIUM_THEMES) {
      expect(THEME_ART[id], `artwork for ${id}`).toBeTruthy();
    }
  });

  it("keeps standard themes without premium treatment", () => {
    for (const id of ["nature", "moderne", "corporate"] as const) {
      expect(isPremiumTheme(id)).toBe(false);
    }
  });

  it("declares a tier on every theme", () => {
    for (const t of THEMES) {
      expect(["standard", "premium"]).toContain(t.tier);
    }
  });
});

describe("invitation data round-trip", () => {
  it("keeps new optional fields through encode/decode", () => {
    const inv = {
      ...DEMO,
      theme: "jardin" as const,
      welcome: "Cordialement invité(e)",
      families: "Les familles Koné et N'Guessan",
      receptionPlace: "Salle des fêtes Le Jardin",
      receptionAddress: "Riviera Golf, Abidjan",
      photos: ["https://example.com/a.jpg", "https://example.com/b.jpg"],
      music: { enabled: true, url: "https://example.com/piano.mp3", volume: 0.25 },
      rsvpDeadline: "2027-01-15",
      allowGuests: true,
      tz: "Africa/Abidjan",
    };
    const decoded = decodeInvitation(encodeInvitation(inv));
    expect(decoded).toMatchObject({
      theme: "jardin",
      welcome: "Cordialement invité(e)",
      photos: ["https://example.com/a.jpg", "https://example.com/b.jpg"],
      music: { enabled: true, url: "https://example.com/piano.mp3", volume: 0.25 },
      rsvpDeadline: "2027-01-15",
      allowGuests: true,
      tz: "Africa/Abidjan",
    });
  });

  it("decodes old links without the new fields", () => {
    const { music: _m, id: _i, allowGuests: _g, ...old } = DEMO;
    const decoded = decodeInvitation(encodeInvitation(old as typeof DEMO));
    expect(decoded?.music).toBeUndefined();
    expect(decoded?.id).toBeUndefined();
    expect(decoded?.photos).toBeUndefined();
    expect(decoded?.theme).toBe("royal");
  });
});

describe("clampVolume", () => {
  it("defaults to 25% when unset", () => {
    expect(clampVolume(undefined)).toBe(0.25);
  });
  it("clamps into [0.05, 1]", () => {
    expect(clampVolume(0)).toBe(0.05);
    expect(clampVolume(0.3)).toBe(0.3);
    expect(clampVolume(2)).toBe(1);
  });
});

describe("demo invitation", () => {
  it("ships with royalty-free music and its own response id", () => {
    expect(DEMO.music?.enabled).toBe(true);
    expect(DEMO.music?.url).toMatch(/gymnopedie-cc0\.mp3$/);
    expect(DEMO.id).toBe("demo");
  });
});
