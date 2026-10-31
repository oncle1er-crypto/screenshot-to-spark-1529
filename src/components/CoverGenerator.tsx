import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateCover } from "@/lib/responses.functions";
import type { Invitation } from "@/lib/invitation";

const MAX = 5;
const SURPRISES = [
  "palais ivoirien doré, colonnes de marbre et lustres en cristal",
  "lagune d'Abidjan au coucher du soleil, reflets roses et dorés",
  "bougainvilliers fuchsia et feuillages tropicaux sur papier ivoire",
  "voilages de soie champagne, perles et lumière douce",
  "motifs wax et kente raffinés, tons terre et or",
  "jardin de roses blanches et pivoines poudrées, rosée du matin",
  "nuit étoilée bleu nuit avec dorures art déco",
  "feuilles de palmier émeraude et touches de laiton",
  "aquarelle florale pastel, eucalyptus et gypsophile",
  "velours bordeaux, dentelle fine et bougies",
];

export function CoverGenerator({ inv, ownerKey, onChange }: { inv: Invitation; ownerKey: string; onChange: (url: string | undefined) => void }) {
  const gen = useServerFn(generateCover);
  const storeKey = `ecf-covers-${inv.id}`;
  const [history, setHistory] = useState<string[]>([]);
  const [remaining, setRemaining] = useState(MAX);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem(storeKey) || "[]") as string[];
      setHistory(h); setRemaining(Math.max(0, MAX - h.length));
    } catch { /* ignore */ }
  }, [storeKey]);

  async function run() {
    if (!inv.id || remaining <= 0) return;
    setLoading(true); setError(null);
    const mood = SURPRISES[Math.floor(Math.random() * SURPRISES.length)]!;
    try {
      const r = await gen({ data: { id: inv.id, key: ownerKey, eventType: inv.type, mood, theme: inv.theme } });
      if (r.ok) {
        const h = [...history, r.url].slice(-MAX);
        setHistory(h); localStorage.setItem(storeKey, JSON.stringify(h));
        setRemaining(r.remaining); onChange(r.url);
      } else { setError(r.error); if ("remaining" in r && r.remaining === 0) setRemaining(0); }
    } catch { setError("Le générateur est momentanément indisponible."); }
    finally { setLoading(false); }
  }

  return (
    <section className="space-y-3 rounded-md border border-primary/40 bg-secondary/40 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl">✦ Décor surprise</h2>
        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">{remaining}/{MAX} restants</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Pas d'inspiration ? Cliquez sur le bouton : l'IA peint un décor unique au hasard, adapté à votre événement.
        Vos noms, la date et vos photos s'affichent par-dessus automatiquement. Vous avez droit à {MAX} essais par invitation.
      </p>
      <ol className="list-decimal space-y-0.5 pl-4 text-xs text-muted-foreground">
        <li>Cliquez sur « Générer un décor surprise » (environ 30 secondes).</li>
        <li>Le décor s'applique tout de suite à votre invitation.</li>
        <li>Vos décors précédents restent ci-dessous : touchez-en un pour le remettre.</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={run} disabled={loading || remaining <= 0} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60">
          {loading ? "Peinture en cours (≈ 30 s)…" : remaining <= 0 ? "Essais épuisés" : "🎲 Générer un décor surprise"}
        </button>
        {inv.cover && <button type="button" onClick={() => onChange(undefined)} className="rounded-md border px-4 py-2 text-sm">Retirer le décor</button>}
      </div>
      {loading && <div className="aspect-[2/3] w-24 animate-pulse rounded-md bg-muted" aria-hidden />}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {history.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Mes décors (le décor encadré est celui utilisé) :</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {history.map((u, i) => (
              <button key={u} type="button" onClick={() => onChange(u)} aria-label={`Utiliser le décor ${i + 1}`}
                className={`shrink-0 overflow-hidden rounded-md border-2 ${inv.cover === u ? "border-primary" : "border-transparent"}`}>
                <img src={u} alt={`Décor ${i + 1}`} className="aspect-[2/3] w-20 object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
      {remaining <= 0 && <p className="text-xs text-muted-foreground">Vous avez utilisé vos {MAX} essais : choisissez votre préféré parmi vos décors ci-dessus.</p>}
    </section>
  );
}
