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
