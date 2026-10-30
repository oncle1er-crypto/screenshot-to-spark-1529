// Client-safe types and helpers for the AI ambiance generator.
import type { CSSProperties } from "react";

export const DISPLAY_FONTS = {
  cormorant: '"Cormorant Garamond", ui-serif, Georgia, serif',
  lora: '"Lora", ui-serif, Georgia, serif',
  montserrat: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
  dm: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  manrope: '"Manrope", ui-sans-serif, system-ui, sans-serif',
} as const;

export const SCRIPT_FONTS = {
  greatvibes: '"Great Vibes", cursive',
  parisienne: '"Parisienne", cursive',
  pattaya: '"Pattaya", cursive',
  caveat: '"Caveat", cursive',
} as const;

export type DisplayFont = keyof typeof DISPLAY_FONTS;
export type ScriptFont = keyof typeof SCRIPT_FONTS;

export type Ambiance = {
  name: string;
  why: string;
  bg: string;
  fg: string;
  accent: string;
  env: string;
  display: DisplayFont;
  script: ScriptFont;
  musicStyle: string;
  searchTerms: string[];
};

const HEX = /^#[0-9a-f]{6}$/i;

function luminance(hex: string): number {
  const ch = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
}

export function contrastRatio(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  const l1 = Math.max(x, y), l2 = Math.min(x, y);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Validates an AI-proposed ambiance. Text colour is forced readable (≥ 4.5:1) on the background. */
export function cleanAmbiance(raw: unknown): Ambiance | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "");
  const bg = str("bg", 7), accent = str("accent", 7);
  if (!HEX.test(bg) || !HEX.test(accent)) return null;
  let fg = str("fg", 7);
  if (!HEX.test(fg) || contrastRatio(bg, fg) < 4.5) fg = luminance(bg) > 0.35 ? "#1f1a17" : "#f8f3ea";
  const env = HEX.test(str("env", 7)) ? str("env", 7) : accent;
  const display = (str("display", 20) in DISPLAY_FONTS ? str("display", 20) : "cormorant") as DisplayFont;
  const script = (str("script", 20) in SCRIPT_FONTS ? str("script", 20) : "greatvibes") as ScriptFont;
  const terms = Array.isArray(r["searchTerms"]) ? (r["searchTerms"] as unknown[]).filter((t): t is string => typeof t === "string").slice(0, 3).map((t) => t.slice(0, 100)) : [];
  return {
    name: str("name", 60) || "Ambiance sur mesure",
    why: str("why", 300),
    bg, fg, accent, env, display, script,
    musicStyle: str("musicStyle", 120),
    searchTerms: terms,
  };
}

/** Readable text colour on the envelope: the ambiance text if it contrasts enough, else near-black/near-white. */
export function envText(a: Pick<Ambiance, "env" | "fg">): string {
  if (HEX.test(a.env) && HEX.test(a.fg) && contrastRatio(a.env, a.fg) >= 4.5) return a.fg;
  if (!HEX.test(a.env)) return a.fg;
  return contrastRatio(a.env, "#1f1a17") >= contrastRatio(a.env, "#f8f3ea") ? "#1f1a17" : "#f8f3ea";
}

/** Class + CSS variables that layer the ambiance on top of the chosen theme. */
export function ambianceProps(a: Ambiance | undefined): { className: string; style: CSSProperties } {
  if (!a) return { className: "", style: {} };
  return {
    className: "amb",
    style: {
      ["--inv-bg" as string]: a.bg,
      ["--inv-fg" as string]: a.fg,
      ["--inv-accent" as string]: a.accent,
      ["--inv-env" as string]: a.env,
      // Texte posé sur l'enveloppe : toujours lisible (≥ 4.5:1) sur sa couleur.
      ["--inv-env-fg" as string]: envText(a),
      ["--amb-display" as string]: DISPLAY_FONTS[a.display],
      ["--amb-script" as string]: SCRIPT_FONTS[a.script],
    } as CSSProperties,
  };
}

const toRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
/** Mixes colour a toward b by t (0..1). */
export function mixHex(a: string, b: string, t: number): string {
  const x = toRgb(a), y = toRgb(b);
  return toHex(x.map((v, i) => v + ((y[i] ?? v) - v) * t));
}

/**
 * Builds an ambiance from the user's own colours, keeping the template's fonts/music.
 * Text is always ≥ 4.5:1 on the background and the accent ≥ 3:1 (adjusted if needed).
 */
export function personalAmbiance(main: string, second: string, mode: "clair" | "sombre", base?: Ambiance): Ambiance | null {
  if (!HEX.test(main) || !HEX.test(second)) return null;
  const bg = mode === "clair" ? mixHex(second, "#ffffff", 0.88) : mixHex(main, "#000000", 0.82);
  const fg = mode === "clair" ? mixHex(main, "#000000", 0.55) : mixHex(second, "#ffffff", 0.85);
  const safeFg = contrastRatio(bg, fg) >= 4.5 ? fg : mode === "clair" ? "#1f1a17" : "#f8f3ea";
  let accent = main;
  const toward = mode === "clair" ? "#000000" : "#ffffff";
  for (let t = 0.1; contrastRatio(bg, accent) < 3 && t <= 1; t += 0.1) accent = mixHex(main, toward, t);
  return {
    name: "Mes couleurs",
    why: "Vos couleurs, harmonisées avec le modèle choisi.",
    bg, fg: safeFg, accent, env: second,
    display: base?.display ?? "cormorant",
    script: base?.script ?? "greatvibes",
    musicStyle: base?.musicStyle ?? "",
    searchTerms: base?.searchTerms ?? [],
  };
}
