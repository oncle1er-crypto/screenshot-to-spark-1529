import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { recommendMusic } from "@/lib/music-advisor.functions";
import { MOODS, youtubeSearchUrl, type MusicAdvice } from "@/lib/music-advice";

export function MusicAdvisor({ eventType }: { eventType: string }) {
  const ask = useServerFn(recommendMusic);
  const [mood, setMood] = useState<string>(MOODS[0]);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<MusicAdvice | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const r = await ask({ data: { eventType, mood: custom.trim() || mood } });
      if ("error" in r) setError(r.error);
      else setAdvice(r.advice);
    } catch {
      setError("Le conseiller est momentanément indisponible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 rounded-md border border-gold/40 bg-secondary/40 p-4">
      <p className="text-sm font-medium">✦ Conseiller musical IA</p>
      <p className="text-xs text-muted-foreground">Pour : {eventType}. Choisissez l'ambiance souhaitée.</p>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((m) => (
          <button key={m} type="button" onClick={() => { setMood(m); setCustom(""); }}
            className={`rounded-full border px-3 py-1 text-xs transition ${mood === m && !custom ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}>
            {m}
          </button>
        ))}
      </div>
      <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={200}
        placeholder="Ou décrivez votre ambiance (ex. dot traditionnelle, élégante, avec kora)"
        className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
      <button type="button" onClick={run} disabled={loading}
        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60">
        {loading ? "Recherche de l'ambiance idéale…" : "Recommander une musique"}
      </button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {advice && (
        <div className="space-y-2 border-t pt-3 text-sm" aria-live="polite">
          <p className="font-display text-lg">{advice.style}</p>
          <p className="text-muted-foreground">{advice.why}</p>
          {advice.examples.length > 0 && (
            <ul className="list-disc pl-5 text-xs">{advice.examples.map((e) => <li key={e}>{e}</li>)}</ul>
          )}
          <div className="flex flex-col gap-2 pt-1">
            {advice.searchTerms.map((t) => (
              <a key={t} href={youtubeSearchUrl(t)} target="_blank" rel="noreferrer"
                className="rounded-md border px-3 py-2 text-xs hover:border-primary">
                Rechercher sur YouTube : « {t} » ↗
              </a>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Choisissez une piste libre de droits, puis collez son lien ci-dessous.</p>
        </div>
      )}
    </div>
  );
}
