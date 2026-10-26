import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { InvitationCard } from "@/components/InvitationCard";
import { DEMO, EVENT_TYPES, THEMES, encodeInvitation, type Invitation, type ThemeId } from "@/lib/invitation";

export const Route = createFileRoute("/creer")({
  validateSearch: (s: Record<string, unknown>): { theme?: ThemeId } => (typeof s["theme"] === "string" ? { theme: s["theme"] as ThemeId } : {}),
  head: () => ({
    meta: [
      { title: "Créer une invitation — ECF Invitations IA" },
      { name: "description", content: "Personnalisez votre invitation numérique avec aperçu en direct, puis partagez-la." },
      { property: "og:title", content: "Créer une invitation — ECF Invitations IA" },
      { property: "og:description", content: "Éditeur d'invitations numériques avec aperçu en temps réel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Creer,
});

const field = "w-full rounded-md border bg-card px-3 py-2.5 text-sm outline-none focus:border-accent";

function Creer() {
  const { theme } = Route.useSearch();
  const [inv, setInv] = useState<Invitation>({ ...DEMO, theme: theme && THEMES.some((t) => t.id === theme) ? theme : DEMO.theme });
  const [guest, setGuest] = useState("");
  const [copied, setCopied] = useState(false);
  const set = (k: keyof Invitation) => (e: { target: { value: string } }) => setInv({ ...inv, [k]: e.target.value });

  const code = encodeInvitation(inv);
  const share = () => {
    const url = `${window.location.origin}/invitation?d=${code}${guest ? `&n=${encodeURIComponent(guest)}` : ""}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl">Votre invitation</h1>
            <p className="text-sm text-muted-foreground">L'aperçu se met à jour pendant que vous écrivez.</p>
          </div>

          <section>
            <h2 className="mb-3 text-xl">1. Type d'événement</h2>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPES.map((t) => (
                <button key={t} onClick={() => setInv({ ...inv, type: t })}
                  className={`rounded-full border px-4 py-1.5 text-sm ${inv.type === t ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
                  {t}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-xl">2. Univers graphique</h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {THEMES.map((t) => (
                <button key={t.id} onClick={() => setInv({ ...inv, theme: t.id })}
                  className={`theme-${t.id} rounded-md border-2 p-1 ${inv.theme === t.id ? "border-accent" : "border-transparent"}`}>
                  <div className="inv inv-pattern flex h-12 items-center justify-center rounded-sm"><span className="inv-accent">✦</span></div>
                  <p className="mt-1 text-[0.7rem]">{t.name}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <h2 className="text-xl sm:col-span-2">3. Informations</h2>
            <label className="sm:col-span-2 text-sm">Titre / noms<input className={field} value={inv.title} onChange={set("title")} /></label>
            <label className="sm:col-span-2 text-sm">Organisateurs<input className={field} value={inv.hosts} onChange={set("hosts")} /></label>
            <label className="text-sm">Date<input type="date" className={field} value={inv.date} onChange={set("date")} /></label>
            <label className="text-sm">Heure<input type="time" className={field} value={inv.time} onChange={set("time")} /></label>
            <label className="text-sm">Lieu<input className={field} value={inv.place} onChange={set("place")} /></label>
            <label className="text-sm">Adresse<input className={field} value={inv.address} onChange={set("address")} /></label>
            <label className="sm:col-span-2 text-sm">Message<textarea rows={3} className={field} value={inv.message} onChange={set("message")} /></label>
            <label className="sm:col-span-2 text-sm">Dress code<input className={field} value={inv.dress} onChange={set("dress")} /></label>
          </section>

          <section className="rounded-md border bg-card p-5">
            <h2 className="mb-3 text-xl">4. Partager</h2>
            <label className="text-sm">Nom de l'invité (facultatif, affiché sur l'enveloppe)
              <input className={field} value={guest} onChange={(e) => setGuest(e.target.value)} placeholder="M. et Mme Traoré" />
            </label>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={share} className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">
                {copied ? "Lien copié ✓" : "Copier le lien"}
              </button>
              <Link to="/invitation" search={{ d: code, n: guest || undefined }} className="rounded-full border px-6 py-2.5 text-sm">
                Prévisualiser l'ouverture
              </Link>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <InvitationCard inv={inv} />
        </aside>
      </div>
    </div>
  );
}
