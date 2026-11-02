import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Plus, Pencil, Users, LogOut, Save, ExternalLink } from "lucide-react";
import { getAccount, updateProfile, attachInvitation, openAccountInvitation } from "@/lib/account.functions";
import { decodeInvitation, randomId } from "@/lib/invitation";
import { InvitationCard } from "@/components/InvitationCard";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/components/AccountProvider";

const accountQuery = queryOptions({ queryKey: ["account"], queryFn: () => getAccount() });
export const Route = createFileRoute("/_authenticated/espace")({
  staticData: { sitemap: false },
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(accountQuery); },
  head: () => ({ meta: [{ title: "Mes créations — ECF Invitations IA" }, { name: "description", content: "Votre espace personnel : profil, invitations et suivi des invités." }, { property: "og:title", content: "Mes créations — ECF" }, { property: "og:description", content: "Retrouvez vos invitations et leurs confirmations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  errorComponent: () => <AccountError />,
  notFoundComponent: () => <p className="p-8">Espace introuvable.</p>,
  component: Espace,
});
function AccountError() {
  const router = Route.useNavigate();
  return <main className="space-y-4 p-8"><p role="alert">Votre espace n’a pas pu être chargé.</p><Button onClick={() => void router({ to: "/auth" })}>Retour à la connexion</Button></main>;
}
function Espace() {
  const { data } = useSuspenseQuery(accountQuery);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAccount();
  const [name, setName] = useState(data.profile?.display_name ?? "");
  const [notice, setNotice] = useState("");
  const update = useServerFn(updateProfile);
  const attach = useServerFn(attachInvitation);
  const open = useServerFn(openAccountInvitation);
  const profile = useMutation({ mutationFn: update, onSuccess: () => { setNotice("Profil enregistré."); void queryClient.invalidateQueries({ queryKey: ["account"] }); } });
  const importDraft = useMutation({ mutationFn: async () => {
    const raw = localStorage.getItem("ecf-draft");
    if (!raw) throw new Error("Aucun brouillon enregistré sur cet appareil.");
    const draft = JSON.parse(raw);
    if (!draft.inv?.id || !draft.key) throw new Error("Aucun brouillon disponible.");
    return attach({ data: { id: draft.inv.id, key: draft.key } });
  }, onSuccess: () => { setNotice("Invitation ajoutée à votre compte."); void queryClient.invalidateQueries({ queryKey: ["account"] }); } });
  const edit = useMutation({ mutationFn: async (id: string) => {
    const key = randomId(24);
    const result = await open({ data: { id, key } });
    const inv = decodeInvitation(result.code);
    if (!inv) throw new Error("Invitation illisible.");
    localStorage.setItem("ecf-draft", JSON.stringify({ inv, key }));
    await navigate({ to: "/creer" });
  } });
  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-6xl px-5 py-10">
    <header className="flex flex-wrap justify-between gap-4 border-b pb-7"><div><p className="text-xs uppercase text-primary">Votre espace personnel</p><h1 className="mt-3 text-3xl">Mes créations</h1><p className="mt-2 text-sm text-muted-foreground">{data.profile?.display_name || user?.email}</p></div><Button variant="outline" onClick={async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); localStorage.removeItem("ecf-draft"); await navigate({ to: "/auth", replace: true }); }}><LogOut /> Déconnexion</Button></header>
    <section className="flex flex-wrap items-end gap-4 border-b py-6"><form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); profile.mutate({ data: { name } }); }}><label className="text-sm">Nom du profil<input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className="mt-2 block h-10 rounded-md border bg-card px-3" /></label><Button variant="outline" type="submit" disabled={profile.isPending}><Save /> Enregistrer le profil</Button></form></section>
    <div className="my-7 flex flex-wrap gap-3"><Button asChild><Link to="/modeles" onClick={() => localStorage.removeItem("ecf-draft")}><Plus /> Nouvelle invitation</Link></Button><Button variant="outline" onClick={() => importDraft.mutate()} disabled={importDraft.isPending}>Récupérer mon brouillon sur cet appareil</Button></div>
    {notice && <p role="status" className="mb-5 text-sm text-primary">{notice}</p>}{(profile.error || importDraft.error || edit.error) && <p role="alert" className="mb-5 text-sm text-destructive">{(profile.error || importDraft.error || edit.error)?.message}</p>}
    {data.invitations.length === 0 ? <div className="border-y py-16 text-center"><h2 className="text-2xl">Aucune création pour le moment</h2><Button asChild className="mt-6"><Link to="/modeles"><Plus /> Choisir un modèle</Link></Button></div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.invitations.map((item) => {
      const inv = item.code ? decodeInvitation(item.code) : null;
      return <article key={item.invitation_id} className="overflow-hidden rounded-md border bg-card"><div className="h-56 overflow-hidden" aria-hidden>{inv && <InvitationCard inv={inv} />}</div><div className="space-y-4 p-5"><h2 className="break-words text-xl">{item.title || "Mon invitation"}</h2><p className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString("fr-FR")}</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={edit.isPending} onClick={() => edit.mutate(item.invitation_id)}><Pencil /> Modifier</Button><Button size="sm" asChild><Link to="/espace/invites/$id" params={{ id: item.invitation_id }}><Users /> Carnet d’invités</Link></Button><Button size="icon" variant="ghost" asChild title="Ouvrir l’invitation"><Link aria-label="Ouvrir l’invitation" to="/i/$id" params={{ id: item.invitation_id }} search={{ n: undefined }} target="_blank" rel="noreferrer"><ExternalLink /></Link></Button></div></div></article>;
    })}</div>}
  </main></div>;
}