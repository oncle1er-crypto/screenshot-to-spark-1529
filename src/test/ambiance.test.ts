import { describe, expect, it } from "vitest";
import { cleanAmbiance, contrastRatio, ambianceProps } from "@/lib/ambiance";

const base = { name: "Assinie", why: "", bg: "#f5ece0", fg: "#2a1f1a", accent: "#c0563f", env: "#e0c9a6", display: "lora", script: "caveat", musicStyle: "Piano", searchTerms: ["a", "b", "c", "d"] };

describe("ambiance IA", () => {
  it("rejects non-hex colours", () => {
    expect(cleanAmbiance({ ...base, bg: "red" })).toBeNull();
  });
  it("forces readable text (≥ 4.5:1) when the AI picks low-contrast text", () => {
    const a = cleanAmbiance({ ...base, fg: "#eee2d2" })!;
    expect(contrastRatio(a.bg, a.fg)).toBeGreaterThanOrEqual(4.5);
  });
  it("falls back to allowed fonts and keeps at most 3 search terms", () => {
    const a = cleanAmbiance({ ...base, display: "Comic Sans", script: "x" })!;
    expect(a.display).toBe("cormorant");
    expect(a.script).toBe("greatvibes");
    expect(a.searchTerms).toHaveLength(3);
  });
  it("overrides theme colour variables", () => {
    const p = ambianceProps(cleanAmbiance(base)!);
    expect((p.style as Record<string, string>)["--inv-accent"]).toBe("#c0563f");
  });
});

import { personalAmbiance } from "@/lib/ambiance";
describe("couleurs personnelles", () => {
  it("rejects invalid colours", () => { expect(personalAmbiance("jaune", "#ffffff", "clair")).toBeNull(); });
  it("keeps text readable and accent visible even with a pale yellow", () => {
    for (const mode of ["clair", "sombre"] as const) {
      const a = personalAmbiance("#f7e98e", "#fff8d0", mode)!;
      expect(contrastRatio(a.bg, a.fg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(a.bg, a.accent)).toBeGreaterThanOrEqual(3);
    }
  });
  it("keeps the template fonts and uses the second colour for the envelope", () => {
    const a = personalAmbiance("#8a9a86", "#d4a373", "clair", { ...base, display: "lora", script: "caveat" } as never)!;
    expect(a.display).toBe("lora"); expect(a.env).toBe("#d4a373");
  });
});

import { UNIVERSE_PALETTES } from "@/components/MyColors";
describe("palettes par univers", () => {
  it("propose Mariage, Dot et Baptême, chacune avec des palettes lisibles", () => {
    expect(UNIVERSE_PALETTES.map((u) => u.label)).toEqual(["Mariage", "Dot", "Baptême"]);
    for (const u of UNIVERSE_PALETTES) for (const p of u.presets) {
      const a = personalAmbiance(p.main, p.second, "clair")!;
      expect(contrastRatio(a.bg, a.fg)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("reconnaît le type d'événement Dot", () => {
    expect(UNIVERSE_PALETTES.find((u) => u.match.test("Dot"))?.id).toBe("dot");
  });
});

import { envText } from "@/lib/ambiance";
describe("texte de l'enveloppe", () => {
  it("reste lisible sur une enveloppe verte même si le texte du modèle est sombre", () => {
    const c = envText({ env: "#148c46", fg: "#3a2a10" });
    expect(contrastRatio("#148c46", c)).toBeGreaterThanOrEqual(4.5);
  });
});
