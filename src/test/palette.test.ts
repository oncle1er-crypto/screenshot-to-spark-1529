import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(process.cwd(), "src/styles.css"), "utf8");

function token(name: string): string {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!match?.[1]) throw new Error(`Jeton --${name} introuvable`);
  return match[1];
}

function luminance(hex: string): number {
  const [r, g, b] = hex.replace("#", "").match(/../g)!.map((part) => parseInt(part, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

describe("palette or champagne", () => {
  it("garde le texte des boutons principaux lisible (WCAG AA)", () => {
    expect(contrast(token("primary"), token("primary-foreground"))).toBeGreaterThanOrEqual(4.5);
  });
});
