import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { GuestBookPanel } from "@/components/GuestPlanner";
import { getAccountResponses } from "@/lib/account.functions";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw } from "lucide-react";
const guestQuery = (id: string) => queryOptions({ queryKey: ["account-guests", id], queryFn: () => getAccountResponses({ data: { id } }), refetchInterval: 30_000 });
export const Route = createFileRoute("/_authenticated/espace_/invites/$id")({
  staticData: { sitemap: false },
  loader: async ({ context, params }) => { await context.queryClient.ensureQueryData(guestQuery(params.id)); },
  head: () => ({ meta: [{ title: "Carnet d’invités — ECF Invitations IA" }, { name: "description", content: "Les confirmations et messages privés de votre invitation." }, { property: "og:title", content: "Mes invités — ECF" }, { property: "og:description", content: "Suivi privé des invités de votre création." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  errorComponent: () => <GuestError />,
  notFoundComponent: () => <p className="p-8">Invitation introuvable.</p>,
  component: Guests,
});
function GuestError() { const router = useRouter(); return <main className="space-y-4 p-8"><p role="alert">Cette invitation est inaccessible ou n’a pas pu être chargée.</p><Button onClick={() => void router.invalidate()}>Réessayer</Button><Button variant="link" asChild><Link to="/espace">Mes créations</Link></Button></main>; }
function Guests() {
  const { id } = Route.useParams();
  const { data, refetch, isFetching } = useSuspenseQuery(guestQuery(id));
  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-4xl space-y-7 px-5 py-10"><Button variant="link" asChild><Link to="/espace"><ArrowLeft /> Mes créations</Link></Button><header className="flex flex-wrap justify-between gap-4"><div><h1 className="text-3xl">Carnet d’invités</h1><p className="mt-2 break-words text-muted-foreground">{data.title}</p></div><Button variant="outline" disabled={isFetching} onClick={() => void refetch()}><RefreshCw /> Actualiser</Button></header><GuestBookPanel id={id} title={data.title} rsvps={data.rsvps} guestbook={data.guestbook} events={data.events} onChange={() => void refetch()} /></main></div>;
}