import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { RefreshCw, Users, ArrowLeft, ExternalLink, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { listResponses } from "@/lib/responses.functions";
import { GuestBookPanel } from "@/components/GuestPlanner";

const responsesQuery = (i?: string, k?: string) => queryOptions({
  queryKey: ["invitation-responses", i, k],
  queryFn: async (): Promise<Awaited<ReturnType<typeof listResponses>>> => i && k ? listResponses({ data: { id: i, key: k } }) : { ok: false },
  staleTime: 0,
  refetchInterval: 30_000,
});

export const Route = createFileRoute("/reponses")({
  staticData: { sitemap: false },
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
  const { i, k } = Route.useSearch();
  const { data, refetch, isFetching } = useSuspenseQuery(responsesQuery(i, k));
  const ok = data.ok ? data : null;

  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-5xl space-y-8 px-5 py-10">
    <Button variant="link" asChild className="px-0"><Link to="/creer"><ArrowLeft /> Retour à l’éditeur</Link></Button>
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase text-muted-foreground">Suivi de votre invitation</p><h1 className="mt-2 text-3xl">Liste des invités</h1><p className="mt-2 break-words text-muted-foreground">{ok?.title}</p></div>
      {ok && <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={isFetching ? "animate-spin" : ""} /> Actualiser</Button>}
    </header>
    {!ok ? <p role="alert" className="border-l-2 border-primary pl-4 text-sm">Ce lien de suivi est invalide. Ouvrez « Liste des invités » depuis <Link to="/creer" className="underline">votre éditeur</Link> sur l’appareil où vous avez créé l’invitation.</p> : <>
      {i && <div className="flex flex-wrap items-center justify-between gap-3 border-y py-4"><div><p className="text-xs text-muted-foreground">Invitation associée aux réponses</p><p className="mt-1 text-sm">/i/{i}</p></div><Button variant="outline" asChild><Link to="/i/$id" params={{ id: i }} search={{ n: undefined }} target="_blank" rel="noreferrer"><ExternalLink /> Ouvrir le lien partagé</Link></Button></div>}
      {i && <GuestBookPanel id={i} ownerKey={k} title={ok.title} rsvps={ok.rsvps} guestbook={ok.guestbook} events={ok.events} onChange={() => void refetch()} />}
    </>}
  </main></div>;
}
