import { describe, it, expect } from "vitest";
import { dominantColors } from "@/lib/fabric";
const img = (cols: [number, number, number, number][]) => new Uint8ClampedArray(cols.flatMap(([r, g, b, n]) => Array.from({ length: n }, () => [r, g, b, 255]).flat()));
describe("dominantColors", () => {
  it("ordonne par présence", () => {
    expect(dominantColors(img([[20, 140, 70, 10], [230, 160, 20, 30]]), 2)).toEqual(["#e6a014", "#148c46"]);
  });
  it("fusionne les teintes trop proches", () => {
    expect(dominantColors(img([[200, 30, 40, 10], [205, 35, 45, 10]]), 3)).toHaveLength(1);
  });
});
