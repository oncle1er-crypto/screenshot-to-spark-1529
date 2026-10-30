// Extraction des couleurs dominantes d'une photo de pagne (calcul local, sans IA).

const hex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** Regroupe les pixels RGBA en cases de couleur et renvoie jusqu'à `n` teintes bien distinctes, de la plus présente à la moins présente. */
export function dominantColors(px: Uint8ClampedArray, n = 3): string[] {
  const bins = new Map<number, { c: number; r: number; g: number; b: number }>();
  for (let i = 0; i < px.length; i += 4) {
    if ((px[i + 3] ?? 255) < 128) continue;
    const r = px[i]!, g = px[i + 1]!, b = px[i + 2]!;
    const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const e = bins.get(k) ?? { c: 0, r: 0, g: 0, b: 0 };
    e.c++; e.r += r; e.g += g; e.b += b; bins.set(k, e);
  }
  const sorted = [...bins.values()].sort((a, b) => b.c - a.c).map((e) => [e.r / e.c, e.g / e.c, e.b / e.c] as const);
  const out: (readonly [number, number, number])[] = [];
  for (const c of sorted) {
    if (out.every((o) => Math.hypot(o[0] - c[0], o[1] - c[1], o[2] - c[2]) > 70)) out.push(c);
    if (out.length >= n) break;
  }
  return out.map((c) => hex(c[0], c[1], c[2]));
}
