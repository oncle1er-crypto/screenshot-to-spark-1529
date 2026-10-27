import { describe, expect, it } from "vitest";
import { PREMIUM_THEMES, THEMES, isPremiumTheme } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";

describe("theme tiers", () => {
  it("marks exactly royal, romantique and afrique as premium", () => {
    expect(PREMIUM_THEMES).toEqual(["royal", "romantique", "afrique"]);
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
