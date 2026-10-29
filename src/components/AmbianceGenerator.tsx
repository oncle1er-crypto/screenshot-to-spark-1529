import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateAmbiance } from "@/lib/ambiance.functions";
import { DISPLAY_FONTS, SCRIPT_FONTS, type Ambiance } from "@/lib/ambiance";
import { MOODS, youtubeSearchUrl } from "@/lib/music-advice";

export function AmbianceGenerator({ eventType, theme, value, onChange }: {
  eventType: string; theme: string; value: Ambiance | undefined; onChange: (a: Ambiance | undefined) => void;
}) {
  const ask = useServerFn(generateAmbiance);
  const [mood, setMood] = useState<string>(MOODS[0]);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setLoading(true); setError(null);
    try {
      const r = await ask({ data: { eventType, theme, mood: custom.trim() || mood } });
      if ("error" in r) setError(r.error); else onChange(r.ambiance);
    } catch { setError("Le générateur est momentanément indisponible."); }
    finally { setLoading(false); }
  }

  return (
    <section className="space-y-3 rounded-md border border-primary/40 bg-secondary/40 p-5">
      <h2 className="text-xl">✦ Générateur d'ambiance IA</h2>
      <p className="text-xs text-muted-foreground">Décrivez l'ambiance : l'IA propose couleurs, typographies et musique, appliquées par-dessus votre modèle.</p>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((m) => (
          <button key={m} type="button" onClick={() => { setMood(m); setCustom(""); }}
            className={`rounded-full border px-3 py-1 text-xs ${mood === m && !custom ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}>{m}</button>
        ))}
      </div>
      <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={200}
        placeholder="Ex. coucher de soleil à Assinie, bohème, terracotta et or"
        className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={run} disabled={loading}
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60">
          {loading ? "Composition de l'ambiance…" : value ? "Générer une autre ambiance" : "Générer l'ambiance"}
        </button>
        {value && <button type="button" onClick={() => onChange(undefined)} className="rounded-md border px-4 py-2 text-sm">Revenir au modèle d'origine</button>}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {value && (
        <div className="space-y-2 border-t pt-3 text-sm" aria-live="polite">
          <p className="font-medium">{value.name}</p>
          {value.why && <p className="text-muted-foreground">{value.why}</p>}
          <div className="flex gap-2" aria-label="Palette">
            {[value.bg, value.fg, value.accent, value.env].map((c, i) => (
              <span key={i} title={c} className="h-8 w-8 rounded-full border" style={{ background: c }} />
            ))}
          </div>
          <p className="text-xs">
            Titres : <span style={{ fontFamily: DISPLAY_FONTS[value.display] }} className="text-base">Aa</span> ·
            Manuscrite : <span style={{ fontFamily: SCRIPT_FONTS[value.script] }} className="text-lg">Awa</span>
          </p>
          {value.musicStyle && <p className="text-xs">Musique : {value.musicStyle}</p>}
          <div className="flex flex-col gap-1">
            {value.searchTerms.map((t) => (
              <a key={t} href={youtubeSearchUrl(t)} target="_blank" rel="noreferrer" className="rounded-md border px-3 py-1.5 text-xs hover:border-primary">YouTube : « {t} » ↗</a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
