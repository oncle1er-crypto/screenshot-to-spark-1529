import { useState } from "react";
import { personalAmbiance, type Ambiance } from "@/lib/ambiance";

const PRESETS: { name: string; main: string; second: string }[] = [
  { name: "Bordeaux & Or", main: "#7a1f2b", second: "#d4af61" },
  { name: "Sauge & Terracotta", main: "#5f7a5a", second: "#d4a373" },
  { name: "Bleu nuit & Argent", main: "#1d2b5a", second: "#c9ccd6" },
  { name: "Forêt & Rose poudré", main: "#244a34", second: "#e8b8b8" },
  { name: "Orange & Vert CI", main: "#e0761b", second: "#1f8a4c" },
];

export function MyColors({ value, base, onChange }: {
  value: Ambiance | undefined; base: Ambiance | undefined; onChange: (a: Ambiance | undefined) => void;
}) {
  const [main, setMain] = useState("#7a1f2b");
  const [second, setSecond] = useState("#d4af61");
  const [mode, setMode] = useState<"clair" | "sombre">("clair");
  const active = value?.name === "Mes couleurs";
  const fontsFrom = active ? value : base;

  const apply = (m = main, s = second, md = mode) => {
    setMain(m); setSecond(s); setMode(md);
    const a = personalAmbiance(m, s, md, fontsFrom);
    if (a) onChange(a);
  };

  return (
    <section className="space-y-3 rounded-md border p-5">
      <h2 className="text-xl">🎨 Mes couleurs</h2>
      <p className="text-xs text-muted-foreground">Choisissez les couleurs de votre fête : le modèle s'adapte (cachet, enveloppe, textes, boutons) en restant lisible.</p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.name} type="button" onClick={() => apply(p.main, p.second)}
            className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs hover:border-primary">
            <span className="h-4 w-4 rounded-full border" style={{ background: p.main }} />
            <span className="-ml-2.5 h-4 w-4 rounded-full border" style={{ background: p.second }} />
            {p.name}
          </button>
        ))}
      </div>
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
