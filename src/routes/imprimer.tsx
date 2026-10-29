import { createFileRoute, Link } from "@tanstack/react-router";
import { DEMO, decodeInvitation, formatDate } from "@/lib/invitation";
import { InvitationCard } from "@/components/InvitationCard";

export const Route = createFileRoute("/imprimer")({
  validateSearch: (s: Record<string, unknown>): { d?: string | undefined } => ({
    d: typeof s["d"] === "string" ? s["d"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Version imprimable A4 — ECF Invitations IA" },
      { name: "description", content: "Imprimez votre invitation au format A4 avec photos, programme et informations pratiques." },
      { property: "og:title", content: "Invitation imprimable A4 — ECF" },
      { property: "og:description", content: "Le carton papier assorti à votre invitation digitale." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Imprimer,
});

function Imprimer() {
  const { d } = Route.useSearch();
  const inv = (d && decodeInvitation(d)) || DEMO;
  const photos = (inv.photos ?? []).filter(Boolean).slice(0, 4);
  const program = inv.program.filter((p) => p.label);

  return (
    <div className="print-root min-h-screen bg-muted py-8 print:bg-transparent print:py-0">
      <style>{`@page { size: A4; margin: 0; } @media print { .no-print { display: none !important; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
      <div className="no-print mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4">
        <Link to="/creer" className="text-sm underline">← Retour à l'éditeur</Link>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">
          Imprimer / enregistrer en PDF
        </button>
      </div>

      {/* Page 1 : le carton */}
      <section className="a4-page mx-auto flex items-center justify-center bg-background p-[18mm] shadow-lg print:shadow-none">
        <InvitationCard inv={inv} className="w-[140mm]" />
      </section>

      {/* Page 2 : informations pratiques */}
      <section className={`theme-${inv.theme} a4-page mx-auto mt-8 bg-background p-[18mm] shadow-lg print:mt-0 print:shadow-none`}>
        <div className="flex h-full flex-col gap-8 text-center text-foreground">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">{inv.type}</p>
            <h1 className="font-display text-5xl">{inv.title}</h1>
            <p className="mt-2 capitalize">{formatDate(inv.date)}{inv.time && ` · ${inv.time.replace(":", "H")}`}</p>
          </div>
          {inv.families && <p className="mx-auto max-w-[140mm] text-sm italic">{inv.families}</p>}
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div><p className="text-xs uppercase tracking-widest text-muted-foreground">Cérémonie</p><p className="font-semibold">{inv.place}</p><p>{inv.address}</p></div>
            <div><p className="text-xs uppercase tracking-widest text-muted-foreground">Réception</p><p className="font-semibold">{inv.receptionPlace || inv.place}</p><p>{inv.receptionAddress || inv.address}</p></div>
          </div>
          {program.length > 0 && (
            <div>
              <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Programme</p>
              <ul className="mx-auto max-w-[110mm] space-y-1 text-sm">
                {program.map((p, i) => <li key={i} className="flex justify-between border-b border-dotted py-1"><span>{p.time}</span><span>{p.label}</span></li>)}
              </ul>
            </div>
          )}
          {photos.length > 0 && (
            <div className={`grid gap-3 ${photos.length > 1 ? "grid-cols-2" : ""}`}>
              {photos.map((src, i) => <img key={i} src={src} alt={`Photo ${i + 1}`} className="aspect-[4/3] w-full rounded-sm object-cover" />)}
            </div>
          )}
          <div className="mt-auto space-y-1 text-sm">
            {inv.dress && <p><b>Dress code :</b> {inv.dress}</p>}
            {inv.rsvpDeadline && <p>Merci de confirmer votre présence avant le {formatDate(inv.rsvpDeadline)}.</p>}
            <p className="text-xs text-muted-foreground">Invitation digitale & réponses en ligne : {typeof window !== "undefined" ? "" : ""}lien envoyé par les hôtes</p>
          </div>
        </div>
      </section>
    </div>
  );
}
