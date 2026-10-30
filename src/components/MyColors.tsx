import { useState } from "react";
import { personalAmbiance, type Ambiance } from "@/lib/ambiance";

type Preset = { name: string; main: string; second: string };
const PRESETS: Preset[] = [
  { name: "Bordeaux & Or", main: "#7a1f2b", second: "#d4af61" },
  { name: "Sauge & Terracotta", main: "#5f7a5a", second: "#d4a373" },
  { name: "Bleu nuit & Argent", main: "#1d2b5a", second: "#c9ccd6" },
  { name: "Forêt & Rose poudré", main: "#244a34", second: "#e8b8b8" },
  { name: "Orange & Vert CI", main: "#e0761b", second: "#1f8a4c" },
];

/** Palettes prêtes par type d'événement (clic direct). */
export const UNIVERSE_PALETTES: { id: string; label: string; match: RegExp; presets: Preset[] }[] = [
  { id: "mariage", label: "Mariage", match: /mariage/i, presets: [
    { name: "Ivoire & Champagne", main: "#8a6a3b", second: "#efe4cf" },
    { name: "Blush & Or rose", main: "#a8576a", second: "#f2d4cf" },
    { name: "Émeraude & Or", main: "#14532d", second: "#d4b46a" },
    { name: "Bleu poudré & Argent", main: "#3d5a80", second: "#d9e2ec" },
  ] },
  { id: "dot", label: "Dot", match: /dot/i, presets: [
    { name: "Kita royal", main: "#1f6b3a", second: "#e3a21a" },
    { name: "Kente or & rouge", main: "#a1221f", second: "#e8b923" },
    { name: "Indigo Baoulé", main: "#1e2a5e", second: "#c9a24a" },
    { name: "Wax orange & vert", main: "#d35f12", second: "#2f7d4a" },
  ] },
  { id: "bapteme", label: "Baptême", match: /bapt/i, presets: [
    { name: "Ciel & Nuage", main: "#4a7fb0", second: "#e6f0f8" },
    { name: "Rose dragée", main: "#b0567a", second: "#f6e1ea" },
    { name: "Sauge & Crème", main: "#5f7a5a", second: "#f1ede0" },
    { name: "Lavande & Perle", main: "#6b5b95", second: "#ece7f3" },
  ] },
];

export function MyColors({ value, base, eventType = "", onChange }: {
  value: Ambiance | undefined; base: Ambiance | undefined; eventType?: string; onChange: (a: Ambiance | undefined) => void;
}) {
  const [main, setMain] = useState("#7a1f2b");
  const [second, setSecond] = useState("#d4af61");
  const [mode, setMode] = useState<"clair" | "sombre">("clair");
  const [uni, setUni] = useState(() => UNIVERSE_PALETTES.find((u) => u.match.test(eventType))?.id ?? "mariage");
  const active = value?.name === "Mes couleurs";
  const fontsFrom = active ? value : base;

  const apply = (m = main, s = second, md = mode) => {
    setMain(m); setSecond(s); setMode(md);
    const a = personalAmbiance(m, s, md, fontsFrom);
    if (a) onChange(a);
  };
  const group = UNIVERSE_PALETTES.find((u) => u.id === uni)!;
  const chip = (p: Preset) => (
    <button key={p.name} type="button" onClick={() => apply(p.main, p.second)}
      className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs hover:border-primary">
      <span className="h-4 w-4 rounded-full border" style={{ background: p.main }} />
      <span className="-ml-2.5 h-4 w-4 rounded-full border" style={{ background: p.second }} />
      {p.name}
    </button>
  );

  return (
    <section className="space-y-3 rounded-md border p-5">
      <h2 className="text-xl">🎨 Mes couleurs</h2>
      <p className="text-xs text-muted-foreground">Choisissez les couleurs de votre fête : le modèle s'adapte (cachet, enveloppe, textes, boutons) en restant lisible.</p>
      <div className="flex rounded-full border p-0.5 text-xs w-fit" role="tablist" aria-label="Palettes par univers">
        {UNIVERSE_PALETTES.map((u) => (
          <button key={u.id} type="button" role="tab" aria-selected={uni === u.id} onClick={() => setUni(u.id)}
            className={`rounded-full px-3 py-2 ${uni === u.id ? "bg-primary text-primary-foreground" : ""}`}>{u.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">{group.presets.map(chip)}</div>
      <details className="text-xs"><summary className="cursor-pointer text-muted-foreground">Autres palettes</summary>
        <div className="mt-2 flex flex-wrap gap-2">{PRESETS.map(chip)}</div>
      </details>
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-xs">Couleur principale
          <input type="color" value={main} onChange={(e) => apply(e.target.value)} className="h-11 w-16 cursor-pointer rounded border" />
        </label>
        <label className="flex flex-col gap-1 text-xs">Couleur secondaire
          <input type="color" value={second} onChange={(e) => apply(undefined, e.target.value)} className="h-11 w-16 cursor-pointer rounded border" />
        </label>
        <div className="flex rounded-full border p-0.5 text-xs" role="group" aria-label="Fond">
          {(["clair", "sombre"] as const).map((m) => (
            <button key={m} type="button" onClick={() => apply(undefined, undefined, m)}
              className={`rounded-full px-3 py-2 ${mode === m && active ? "bg-primary text-primary-foreground" : ""}`}>Fond {m}</button>
          ))}
        </div>
      </div>
      {active && (
        <button type="button" onClick={() => onChange(base)} className="rounded-md border px-4 py-2 text-sm">Rétablir les couleurs du modèle</button>
      )}
    </section>
  );
}
