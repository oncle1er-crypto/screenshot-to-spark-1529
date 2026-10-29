import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { listResponses } from "@/lib/responses.functions";

export const Route = createFileRoute("/reponses")({
  validateSearch: (s: Record<string, unknown>): { i?: string | undefined; k?: string | undefined } => ({
    i: typeof s["i"] === "string" ? s["i"] : undefined,
    k: typeof s["k"] === "string" ? s["k"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Réponses des invités — ECF Invitations IA" },
      { name: "description", content: "Suivez les confirmations de présence et le livre d'or de votre invitation." },
      { property: "og:title", content: "Réponses des invités — ECF" },
      { property: "og:description", content: "Confirmations de présence et livre d'or." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Reponses,
});

type Data = Awaited<ReturnType<typeof listResponses>>;

function Reponses() {
  const { i, k } = Route.useSearch();
  const load = useServerFn(listResponses);
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!i || !k) { setFailed(true); return; }
    load({ data: { id: i, key: k } }).then(setData).catch(() => setFailed(true));
  }, [i, k, load]);

  const ok = data?.ok ? data : null;
  const yes = ok?.rsvps.filter((r) => r.attending) ?? [];
  const total = yes.reduce((n, r) => n + 1 + r.guests, 0);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-4xl space-y-8 px-5 py-10">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Espace des mariés</p>
          <h1 className="text-4xl">{ok?.title || "Réponses des invités"}</h1>
        </div>

        {(failed || (data && !data.ok)) && (
          <p className="rounded-xl border bg-card p-5 text-sm">
            Ce lien de suivi n'est pas valide. Ouvrez « Voir les réponses » depuis la page <Link to="/creer" className="underline">Créer</Link> sur l'appareil où vous avez préparé l'invitation.
          </p>
        )}
        {!data && !failed && <p className="text-sm text-muted-foreground">Chargement…</p>}

        {ok && (
          <>
            <div className="grid grid-cols-3 gap-3">
              {([["Personnes attendues", total], ["Présents", yes.length], ["Absents", ok.rsvps.length - yes.length]] as const).map(([l, v]) => (
                <div key={l} className="rounded-xl border bg-card p-4">
                  <p className="font-display text-3xl">{v}</p>
                  <p className="text-xs text-muted-foreground">{l}</p>
                </div>
              ))}
            </div>

            <section className="space-y-3">
              <h2 className="text-2xl">Confirmations ({ok.rsvps.length})</h2>
              {ok.rsvps.length === 0 ? <p className="text-sm text-muted-foreground">Aucune réponse pour l'instant.</p> : (
                <ul className="divide-y rounded-xl border bg-card">
                  {ok.rsvps.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 p-4 text-sm">
                      <span className="font-medium">{r.name}{r.attending && r.guests > 0 ? ` +${r.guests}` : ""}</span>
                      <span className={r.attending ? "text-accent" : "text-muted-foreground"}>{r.attending ? "Présent(e)" : "Absent(e)"}</span>
                      {r.note && <p className="w-full italic text-muted-foreground">« {r.note} »</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl">Livre d'or ({ok.guestbook.length})</h2>
              {ok.guestbook.length === 0 ? <p className="text-sm text-muted-foreground">Aucun message pour l'instant.</p> : (
                <ul className="space-y-3">
                  {ok.guestbook.map((g) => (
                    <li key={g.id} className="rounded-xl border bg-card p-4">
                      <p className="font-display text-lg italic">« {g.message} »</p>
                      <p className="mt-1 text-xs text-muted-foreground">— {g.name} · {new Date(g.created_at).toLocaleDateString("fr-FR")}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
