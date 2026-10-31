import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { RefreshCw, Users, ArrowLeft, ExternalLink, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { GuestEmailButton } from "@/components/GuestEmailButton";
import { listResponses } from "@/lib/responses.functions";
import { AddGuestForm, GuestRowActions } from "@/components/GuestPlanner";
import { guestStatus } from "@/lib/guest-planning";

const responsesQuery = (i?: string, k?: string) => queryOptions({
  queryKey: ["invitation-responses", i, k],
  queryFn: async (): Promise<Awaited<ReturnType<typeof listResponses>>> => i && k ? listResponses({ data: { id: i, key: k } }) : { ok: false },
  staleTime: 0,
});

export const Route = createFileRoute("/reponses")({
  validateSearch: (s: Record<string, unknown>) => ({
    i: typeof s["i"] === "string" ? s["i"] : undefined,
    k: typeof s["k"] === "string" ? s["k"] : undefined,
    q: typeof s["q"] === "string" ? s["q"] : "",
    status: s["status"] === "yes" || s["status"] === "no" || s["status"] === "pending" ? s["status"] : "all",
  }),
  loaderDeps: ({ search: { i, k } }) => ({ i, k }),
  loader: async ({ context, deps }) => { await context.queryClient.ensureQueryData(responsesQuery(deps.i, deps.k)); },
  head: () => ({ meta: [
    { title: "Liste des invités — ECF Invitations IA" },
    { name: "description", content: "Retrouvez les noms, confirmations et messages reçus pour votre invitation partagée." },
    { property: "og:title", content: "Liste des invités — ECF" },
    { property: "og:description", content: "Le suivi privé des réponses à votre invitation." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
    { name: "referrer", content: "no-referrer" },
  ] }),
  errorComponent: () => <ResponsesError />,
  notFoundComponent: () => <p className="p-8">Invitation introuvable.</p>,
  component: Reponses,
});

function ResponsesError() {
  const router = useRouter();
  return <main className="mx-auto max-w-xl space-y-4 p-8"><p role="alert">Les réponses n’ont pas pu être chargées.</p><Button onClick={() => void router.invalidate()}>Réessayer</Button></main>;
}

function Reponses() {
  const { i, k, q, status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, refetch, isFetching } = useSuspenseQuery(responsesQuery(i, k));
  const ok = data.ok ? data : null;
  const all = ok?.rsvps ?? [];
  const yes = all.filter((r) => guestStatus(r) === "yes");
  const pending = all.filter((r) => guestStatus(r) === "pending").length;
  const seats = all.reduce((n, r) => n + 1 + r.max_guests, 0);
  const total = yes.reduce((n, r) => n + 1 + r.guests, 0);
  const rows = (ok?.rsvps ?? []).filter((r) => r.name.toLocaleLowerCase("fr").includes(q.toLocaleLowerCase("fr")) && (status === "all" || guestStatus(r) === status));

  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-5xl space-y-8 px-5 py-10">
    <Button variant="link" asChild className="px-0"><Link to="/creer"><ArrowLeft /> Retour à l’éditeur</Link></Button>
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase text-muted-foreground">Suivi de votre invitation</p><h1 className="mt-2 text-3xl">Liste des invités</h1><p className="mt-2 break-words text-muted-foreground">{ok?.title}</p></div>
      {ok && <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={isFetching ? "animate-spin" : ""} /> Actualiser</Button>}
    </header>
    {!ok ? <p role="alert" className="border-l-2 border-primary pl-4 text-sm">Ce lien de suivi est invalide. Ouvrez « Liste des invités » depuis <Link to="/creer" className="underline">votre éditeur</Link> sur l’appareil où vous avez créé l’invitation.</p> : <>
      {i && <div className="flex flex-wrap items-center justify-between gap-3 border-y py-4"><div><p className="text-xs text-muted-foreground">Invitation associée aux réponses</p><p className="mt-1 text-sm">/i/{i}</p></div><Button variant="outline" asChild><Link to="/i/$id" params={{ id: i }} search={{ n: undefined }} target="_blank" rel="noreferrer"><ExternalLink /> Ouvrir le lien partagé</Link></Button></div>}
      <dl className="grid grid-cols-3 gap-4 border-b pb-6 sm:grid-cols-6">{[["Invités", all.length], ["En attente", pending], ["Présents", yes.length], ["Absents", all.length - yes.length - pending], ["Places prévues", seats], ["Personnes confirmées", total]].map(([label, value]) => <div key={label}><dd className="text-3xl font-semibold tabular-nums">{value}</dd><dt className="mt-1 text-xs text-muted-foreground">{label}</dt></div>)}</dl>
      <section className="space-y-3" aria-label="Carnet d’invités"><h2 className="text-2xl">Carnet d’invités</h2><p className="text-sm text-muted-foreground">Ajoutez vos invités avant l’envoi, fixez leurs places, puis envoyez à chacun son lien personnel sur WhatsApp.</p>{i && k && <AddGuestForm id={i} ownerKey={k} onDone={() => void refetch()} />}</section>
      <section className="space-y-4" aria-label="Réponses des invités">
        <div className="flex flex-wrap gap-3"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><input aria-label="Rechercher un invité" value={q} onChange={(e) => void navigate({ search: (prev) => ({ ...prev, q: e.target.value }), replace: true })} placeholder="Rechercher un nom…" className="h-10 w-full rounded-md border bg-background pl-10 pr-3 text-sm" /></label>
        <select aria-label="Filtrer par statut" value={status} onChange={(e) => void navigate({ search: (prev) => ({ ...prev, status: e.target.value }), replace: true })} className="h-10 rounded-md border bg-background px-3 text-sm"><option value="all">Tous les statuts</option><option value="pending">En attente</option><option value="yes">Présents</option><option value="no">Absents</option></select></div>
        {rows.length === 0 ? <div className="py-12 text-center"><Users className="mx-auto mb-4 size-8 text-primary" /><p>{ok.rsvps.length ? "Aucun invité ne correspond à cette recherche." : "Aucune réponse reçue pour le moment."}</p></div> : <ul className="divide-y border-y">{rows.map((r) => <li key={r.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-4"><div className="min-w-0"><p className="break-words font-medium">{r.name}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("fr-FR")}{r.attending && r.guests > 0 ? ` · ${r.guests} accompagnant${r.guests > 1 ? "s" : ""}` : ""} · {1 + r.max_guests} place{r.max_guests ? "s" : ""} prévue{r.max_guests ? "s" : ""}{r.phone ? ` · ${r.phone}` : ""}</p></div><span className={`self-start rounded-sm px-2 py-1 text-xs font-medium ${guestStatus(r) === "yes" ? "bg-primary/10 text-primary" : guestStatus(r) === "pending" ? "border text-foreground" : "bg-muted text-muted-foreground"}`}>{guestStatus(r) === "yes" ? "Présent(e)" : guestStatus(r) === "pending" ? "En attente" : "Absent(e)"}</span>{r.note && <p className="col-span-2 break-words text-sm italic text-muted-foreground">« {r.note} »</p>}{i && k && <div className="col-span-2 space-y-2">{r.phone && <GuestRowActions id={i} ownerKey={k} rsvpId={r.id} name={r.name} phone={r.phone} title={ok.title} pending={guestStatus(r) === "pending"} onRemoved={() => void refetch()} />}<GuestEmailButton id={i} ownerKey={k} rsvpId={r.id} name={r.name} title={ok.title} /></div>}</li>)}</ul>}
      </section>
      <section className="space-y-4"><h2 className="text-2xl">Livre d’or ({ok.guestbook.length})</h2>{ok.guestbook.length === 0 ? <p className="text-sm text-muted-foreground">Aucun message pour l’instant.</p> : <ul className="divide-y">{ok.guestbook.map((g) => <li key={g.id} className="py-4"><p className="break-words font-serif text-xl italic">« {g.message} »</p><p className="mt-2 text-xs text-muted-foreground">— {g.name}</p></li>)}</ul>}</section>
    </>}
  </main></div>;
}
