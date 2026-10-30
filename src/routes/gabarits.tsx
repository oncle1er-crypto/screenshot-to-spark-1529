import { createFileRoute, Link } from "@tanstack/react-router";
import { InvitationCard } from "@/components/InvitationCard";
import { MODEL_DETAILS } from "@/components/ModelSheet";
import { DEMO, THEMES, decodeInvitation, type ThemeId } from "@/lib/invitation";

export const Route = createFileRoute("/gabarits")({
  validateSearch: (s: Record<string, unknown>): { d?: string | undefined; theme?: string | undefined } => ({
    ...(typeof s["d"] === "string" ? { d: s["d"] } : {}),
    ...(typeof s["theme"] === "string" ? { theme: s["theme"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Gabarits imprimables papier épais — ECF Invitations IA" },
      { name: "description", content: "Imprimez chaque univers de la galerie sur papier épais, avec traits de coupe et instructions de découpage." },
      { property: "og:title", content: "Gabarits imprimables — ECF Invitations IA" },
      { property: "og:description", content: "Faire-part A5 sur papier épais avec repères de coupe, pour chaque modèle." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Gabarits,
});

const STEPS = [
  "Papier conseillé : 300 à 350 g/m² (mat, coton ou kraft selon l'univers), format A4.",
  "Dans la fenêtre d'impression : échelle 100 % (« taille réelle »), marges « aucune », arrière-plans activés.",
  "Choisissez « papier épais / cartonné » dans les réglages de l'imprimante et alimentez par le bac manuel.",
  "Laissez sécher l'encre 10 minutes avant de toucher la carte.",
  "Avec une règle métallique et un cutter, coupez le long des quatre traits de coupe (au-delà des coins).",
  "Option : arrondissez les coins à 3 mm ou ajoutez un cachet de cire pour les univers qui en comportent.",
];

function Gabarits() {
  const { d, theme } = Route.useSearch();
  const base = (d && decodeInvitation(d)) || DEMO;
  const list = THEMES.filter((t) => !theme || t.id === theme);
  return (
    <div className="bg-muted/40 py-8 print:bg-transparent print:py-0">
      <div className="mx-auto mb-6 max-w-[210mm] px-4 print:hidden">
        <Link to="/modeles" className="text-sm underline">← Retour aux modèles</Link>
        <h1 className="mt-3 font-display text-3xl">Gabarits imprimables — papier épais</h1>
        <p className="mt-1 text-sm text-muted-foreground">Une page A4 par univers : carte au format A5 (148 × 210 mm) avec traits de coupe.</p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">Imprimer {list.length > 1 ? `les ${list.length} gabarits` : "ce gabarit"}</button>
          {theme && <Link to="/gabarits" search={{ d }} className="rounded-full border px-5 py-2.5 text-sm">Tous les univers</Link>}
        </div>
      </div>
      {list.map((t) => (
        <section key={t.id} className="a4-page relative mx-auto mb-8 flex flex-col items-center bg-background p-[8mm] text-foreground shadow-lg print:mb-0 print:shadow-none" data-testid="gabarit">
          <p className="text-[9pt] uppercase tracking-[0.3em] text-muted-foreground">{t.name} · {t.tier === "premium" ? "Premium" : "Standard"}</p>
          <div className="relative mt-[6mm] w-[148mm]">
            <CropMarks />
            <InvitationCard inv={{ ...base, theme: t.id as ThemeId, ambiance: t.id === base.theme ? base.ambiance : undefined }} className="[&_.shadow-luxe]:shadow-none" />
          </div>
          <div className="mt-auto w-full border-t border-dashed pt-[3mm] text-[8pt] leading-snug text-muted-foreground">
            <p><b>✂ Découpage :</b> coupez le long des traits aux quatre coins (148 × 210 mm). Papier {MODEL_DETAILS[t.id as ThemeId]?.finish[0]?.toLowerCase().includes("kraft") ? "kraft 300 g/m²" : "300–350 g/m²"}, impression à 100 %, sans marge.</p>
            <p>Finitions suggérées : {MODEL_DETAILS[t.id as ThemeId]?.finish.join(" · ")}</p>
          </div>
        </section>
      ))}
    </div>
  );
}

/** Traits de coupe placés hors de la carte, à chaque coin. */
export function CropMarks() {
  const l = "absolute bg-foreground";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {[["-left-[6mm] top-0 h-px w-[4mm]"], ["left-0 -top-[6mm] w-px h-[4mm]"], ["-right-[6mm] top-0 h-px w-[4mm]"], ["right-0 -top-[6mm] w-px h-[4mm]"],
        ["-left-[6mm] bottom-0 h-px w-[4mm]"], ["left-0 -bottom-[6mm] w-px h-[4mm]"], ["-right-[6mm] bottom-0 h-px w-[4mm]"], ["right-0 -bottom-[6mm] w-px h-[4mm]"]]
        .map(([c]) => <span key={c} className={`${l} ${c}`} />)}
    </div>
  );
}
