import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { getInvitationCode } from "@/lib/responses.functions";

export const Route = createFileRoute("/i/$id")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { n?: string | undefined; g?: string } => ({ ...(typeof s["n"] === "string" ? { n: s["n"] } : {}), ...(typeof s["g"] === "string" && /^[a-f0-9]{64}$/.test(s["g"]) ? { g: s["g"] } : {}) }),
  loaderDeps: ({ search }) => ({ n: search.n, g: search.g }),
  loader: async ({ params, deps }) => {
    const { code } = await getInvitationCode({ data: { id: params.id } }).catch(() => ({ code: null }));
    if (code) throw redirect({ to: "/invitation", search: { d: code, n: deps.n, g: deps.g } });
    return null;
  },
  head: () => ({
    meta: [
      { title: "Votre invitation — ECF Invitations IA" },
      { name: "description", content: "Ouverture de votre invitation numérique personnalisée." },
      { property: "og:title", content: "Vous êtes invité(e) — ECF Invitations IA" },
      { property: "og:description", content: "Ouvrez votre invitation numérique personnalisée." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl">Invitation introuvable</h1>
      <p className="text-sm text-muted-foreground">Ce lien n'est plus valide. Demandez aux hôtes de vous renvoyer l'invitation.</p>
      <Link to="/" className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">Accueil</Link>
    </div>
  ),
});
