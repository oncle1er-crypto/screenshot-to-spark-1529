import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateCover } from "@/lib/responses.functions";
import { MOODS } from "@/lib/music-advice";
import type { Invitation } from "@/lib/invitation";

export function CoverGenerator({ inv, ownerKey, onChange }: { inv: Invitation; ownerKey: string; onChange: (url: string | undefined) => void }) {
  const gen = useServerFn(generateCover);
  const [mood, setMood] = useState(inv.ambiance?.name || MOODS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (!inv.id) return;
    setLoading(true); setError(null);
    try {
      const r = await gen({ data: { id: inv.id, key: ownerKey, eventType: inv.type, mood: mood.trim() || MOODS[0], theme: inv.theme } });
      if (r.ok) onChange(r.url); else setError(r.error);
    } catch { setError("Le générateur est momentanément indisponible."); }
    finally { setLoading(false); }
  }

  return (
    <section className="space-y-3 rounded-md border border-primary/40 bg-secondary/40 p-5">
      <h2 className="text-xl">✦ Couverture IA</h2>
      <p className="text-xs text-muted-foreground">L'IA peint un décor unique (sans texte ni visage). Vos noms, la date, votre première photo et la musique s'y superposent automatiquement.</p>
      <input value={mood} onChange={(e) => setMood(e.target.value)} maxLength={200} aria-label="Ambiance de la couverture"
        placeholder="Ex. palais doré, bougainvilliers, lagune au coucher du soleil"
        className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={run} disabled={loading} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60">
          {loading ? "Peinture en cours (≈ 30 s)…" : inv.cover ? "Générer une autre couverture" : "Générer la couverture"}
        </button>
        {inv.cover && <button type="button" onClick={() => onChange(undefined)} className="rounded-md border px-4 py-2 text-sm">Retirer la couverture</button>}
      </div>
      {loading && <div className="aspect-[2/3] w-32 animate-pulse rounded-md bg-muted" aria-hidden />}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {inv.cover && !loading && <img src={inv.cover} alt="Couverture générée" className="w-32 rounded-md shadow" />}
    </section>
  );
}
