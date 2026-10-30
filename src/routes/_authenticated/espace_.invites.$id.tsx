import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { GuestEmailButton } from "@/components/GuestEmailButton";
import { getAccountResponses } from "@/lib/account.functions";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw } from "lucide-react";
const guestQuery = (id: string) => queryOptions({ queryKey: ["account-guests", id], queryFn: () => getAccountResponses({ data: { id } }) });
export const Route = createFileRoute("/_authenticated/espace_/invites/$id")({
  loader: async ({ context, params }) => { await context.queryClient.ensureQueryData(guestQuery(params.id)); },
  head: () => ({ meta: [{ title: "Mes invités — ECF Invitations IA" }, { name: "description", content: "Les confirmations et messages privés de votre invitation." }, { property: "og:title", content: "Mes invités — ECF" }, { property: "og:description", content: "Suivi privé des invités de votre création." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  errorComponent: () => <GuestError />,
  notFoundComponent: () => <p className="p-8">Invitation introuvable.</p>,
  component: Guests,
});
function GuestError() { const router = useRouter(); return <main className="space-y-4 p-8"><p role="alert">Cette invitation est inaccessible ou n’a pas pu être chargée.</p><Button onClick={() => void router.invalidate()}>Réessayer</Button><Button variant="link" asChild><Link to="/espace">Mes créations</Link></Button></main>; }
function Guests() {
  const { id } = Route.useParams();
  const { data, refetch, isFetching } = useSuspenseQuery(guestQuery(id));
  const yes = data.rsvps.filter((r) => r.attending);
  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-4xl space-y-7 px-5 py-10"><Button variant="link" asChild><Link to="/espace"><ArrowLeft /> Mes créations</Link></Button><header className="flex flex-wrap justify-between gap-4"><div><h1 className="text-3xl">Liste privée des invités</h1><p className="mt-2 break-words text-muted-foreground">{data.title}</p></div><Button variant="outline" disabled={isFetching} onClick={() => void refetch()}><RefreshCw /> Actualiser</Button></header><dl className="grid grid-cols-3 gap-3 border-y py-5">{[["Présents", yes.length], ["Absents", data.rsvps.length - yes.length], ["Personnes attendues", yes.reduce((n, r) => n + 1 + r.guests, 0)]].map(([l, v]) => <div key={l}><dd className="text-2xl font-semibold">{v}</dd><dt className="mt-2 text-xs text-muted-foreground">{l}</dt></div>)}</dl><section><h2 className="mb-4 text-xl">Réponses reçues ({data.rsvps.length})</h2>{!data.rsvps.length && <p className="text-sm text-muted-foreground">Aucune réponse pour le moment.</p>}<ul className="divide-y">{data.rsvps.map((r) => <li key={r.id} className="flex flex-wrap justify-between gap-3 py-4"><p className="break-words font-medium">{r.name}{r.guests > 0 && r.attending ? ` +${r.guests}` : ""}</p><span className={r.attending ? "text-primary" : "text-muted-foreground"}>{r.attending ? "Présent(e)" : "Absent(e)"}</span>{r.note && <p className="w-full break-words text-sm italic">{r.note}</p>}<GuestEmailButton id={id} rsvpId={r.id} name={r.name} title={data.title} /></li>)}</ul></section><section><h2 className="mb-4 text-xl">Livre d’or ({data.guestbook.length})</h2>{data.guestbook.map((g) => <blockquote key={g.id} className="border-b py-4"><p className="break-words font-serif text-xl italic">« {g.message} »</p><p className="mt-2 text-sm text-muted-foreground">— {g.name}</p></blockquote>)}</section></main></div>;
}