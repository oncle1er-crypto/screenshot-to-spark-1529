import type { CSSProperties } from "react";
import type { MotionId } from "@/lib/templates";

/** Positions déterministes : même rendu serveur et client, pas de scintillement d'hydratation. */
const MOTES: [number, number, number, number, number][] = [
  [4, 7, 18, 0, 26], [9, 4, 22, 3, -18], [14, 6, 16, 6, 34], [19, 3, 24, 1.5, -24],
  [24, 5, 19, 8, 20], [31, 8, 21, 4, -30], [38, 4, 17, 10, 24], [45, 6, 23, 2, -16],
  [52, 3, 20, 7, 32], [59, 5, 18, 5, -22], [66, 7, 22, 9, 18], [73, 4, 16, 0.5, -28],
  [80, 6, 21, 6.5, 26], [86, 3, 19, 3.5, -20], [92, 5, 23, 11, 30], [97, 7, 17, 8.5, -26],
];

export function BaptismAura({ motion }: { motion: MotionId }) {
  return (
    <div className={`bap-aura bap-aura--${motion}`} aria-hidden="true">
      {MOTES.map(([x, s, dur, delay, drift], i) => (
        <span key={i} style={{ left: `${x}%`, "--s": `${s}px`, "--dur": `${dur}s`, "--delay": `${delay}s`, "--drift": `${drift}px` } as CSSProperties} />
      ))}
    </div>
  );
}
