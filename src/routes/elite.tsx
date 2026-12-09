import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ELITE, ELITE_BAPTEME_DEFAULT, ELITE_DEFAULT, type EliteData, type EliteModel } from "@/lib/elite";

const KIND_LABEL = { mariage: "Mariage", bapteme: "Baptême" } as const;
type Kind = keyof typeof KIND_LABEL;
const presetFor = (kind: Kind): EliteData => (kind === "bapteme" ? ELITE_BAPTEME_DEFAULT : ELITE_DEFAULT);
const names = (data: EliteData) => (data.b.trim() ? `${data.a} & ${data.b}` : data.a);
const kindOf = (m: EliteModel): Kind => m.kind ?? "mariage";

export const Route = createFileRoute("/elite")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Espace Élite — Invitations cinématographiques | ECF" },
    { name: "description", content: "Invitations Premium animées pour mariage et baptême : enveloppe à cachet de cire, décors cinéma, calligraphie tracée et confirmation de présence." },
    { property: "og:title", content: "Espace Élite — Invitations cinématographiques" },
    { property: "og:description", content: "Dentelle Bordeaux, Drapés & Lustres, Domaine des Jardins et Petit Ange : des faire-part dignes d'un film." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Elite,
});

function Elite() {
  const [kind, setKind] = useState<Kind>("mariage");
  const [d, setD] = useState(ELITE_DEFAULT);
  const field = (k: keyof typeof d, label: string) => (
    <label className="grid gap-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <input value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} className="min-h-11 rounded-lg border bg-card px-3" />
    </label>
  );
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-accent">Premium · Élite</p>
        <h1 className="mt-2 text-center text-3xl sm:text-5xl">Invitations <span className="font-serif italic text-primary">cinématographiques</span></h1>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">Cachet de cire, ouverture d'enveloppe, décor animé et prénoms révélés lettre par lettre. Pour un mariage ou un baptême — les textes restent modifiables et le bouton de réponse fonctionne.</p>

        <div className="mt-8 flex justify-center" role="tablist" aria-label="Type d'événement">
          <div className="inline-flex overflow-hidden rounded-full border bg-card p-1">
            {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={kind === k}
                onClick={() => { setKind(k); setD(presetFor(k)); }}
                className={`min-h-10 rounded-full px-5 text-sm font-semibold transition ${kind === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {KIND_LABEL[k]}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-6 grid max-w-3xl gap-3 rounded-2xl border bg-card p-5 sm:grid-cols-2">
          {kind === "bapteme"
            ? <>{field("a", "Prénom de l'enfant")}{field("date", "Date et heure")}{field("place", "Lieu")}</>
            : <>{field("a", "Premier prénom")}{field("b", "Second prénom")}{field("date", "Date et heure")}{field("place", "Lieu")}</>}
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ELITE.map((m) => {
            const sample = kindOf(m) === kind ? d : presetFor(kindOf(m));
            return (
              <Link key={m.id} to="/elite/$id" params={{ id: m.id }} search={sample} className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative aspect-[9/14] overflow-hidden">
                  <img src={m.scene ?? m.envelope} alt="" loading="lazy" width={768} height={1376} className="h-full w-full object-cover transition duration-[3000ms] group-hover:scale-110" />
                  <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Élite</span>
                  <span className="absolute right-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground">{KIND_LABEL[kindOf(m)]}</span>
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-4 pt-12 font-serif text-2xl italic text-background">{names(sample)}</span>
                </div>
                <div className="p-4">
                  <h2 className="text-lg">{m.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{m.tagline}</p>
                  <p className="mt-3 text-sm font-semibold text-primary">▶ Voir la cinématique</p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
