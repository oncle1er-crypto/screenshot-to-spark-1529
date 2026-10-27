import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { InvitationCard } from "@/components/InvitationCard";
import { DEMO, EVENT_TYPES, PROVIDERS, THEMES, TIMEZONES, encodeInvitation, type Invitation, type ThemeId } from "@/lib/invitation";
import { parseYouTubeId } from "@/lib/invitation-extras";
import { MusicAdvisor } from "@/components/MusicAdvisor";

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
  const [preview, setPreview] = useState(false);
  const set = (k: "title" | "hosts" | "date" | "time" | "place" | "address" | "message" | "dress" | "giftNote" | "welcome" | "families" | "receptionPlace" | "receptionAddress" | "rsvpDeadline" | "tz") =>
    (e: { target: { value: string } }) => setInv({ ...inv, [k]: e.target.value });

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
            <label className="text-sm">Fuseau horaire
              <select className={field} value={inv.tz ?? ""} onChange={set("tz")}>
                <option value="">Celui du visiteur</option>
                {TIMEZONES.map((z) => <option key={z} value={z}>{z.replace("_", " ")}</option>)}
              </select>
            </label>
            <label className="text-sm">Lieu de la cérémonie<input className={field} value={inv.place} onChange={set("place")} /></label>
            <label className="sm:col-span-2 text-sm">Adresse<input className={field} value={inv.address} onChange={set("address")} /></label>
            <label className="sm:col-span-2 text-sm">Phrase d'accueil (écran d'entrée)<input className={field} value={inv.welcome ?? ""} onChange={set("welcome")} placeholder="Cordialement invité(e)" /></label>
            <label className="sm:col-span-2 text-sm">Présentation des familles (facultatif)<input className={field} value={inv.families ?? ""} onChange={set("families")} placeholder="Les familles Koné et N'Guessan, unies par leurs enfants" /></label>
            <label className="sm:col-span-2 text-sm">Message<textarea rows={3} className={field} value={inv.message} onChange={set("message")} /></label>
            <label className="sm:col-span-2 text-sm">Dress code<input className={field} value={inv.dress} onChange={set("dress")} /></label>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <h2 className="text-xl sm:col-span-2">4. Réception (facultatif)</h2>
            <label className="text-sm">Lieu de la réception<input className={field} value={inv.receptionPlace ?? ""} onChange={set("receptionPlace")} placeholder="Salle des fêtes…" /></label>
            <label className="text-sm">Adresse de la réception<input className={field} value={inv.receptionAddress ?? ""} onChange={set("receptionAddress")} /></label>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl">5. Photographies (facultatif)</h2>
            <p className="text-xs text-muted-foreground">Collez l'adresse (URL) de chaque photo. Sans photo, la galerie disparaît de l'invitation.</p>
            {(inv.photos ?? []).map((url, i) => (
              <div key={i} className="flex gap-2">
                <input className={field} value={url} placeholder="https://…/photo.jpg"
                  onChange={(e) => setInv({ ...inv, photos: (inv.photos ?? []).map((x, j) => (j === i ? e.target.value : x)) })} />
                <button aria-label="Supprimer la photo" className="px-2 text-muted-foreground"
                  onClick={() => setInv({ ...inv, photos: (inv.photos ?? []).filter((_, j) => j !== i) })}>✕</button>
              </div>
            ))}
            <button className="rounded-full border px-4 py-1.5 text-sm"
              onClick={() => setInv({ ...inv, photos: [...(inv.photos ?? []), ""] })}>+ Ajouter une photo</button>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl">6. Programme de la journée</h2>
            {inv.program.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input type="time" className={`${field} w-32`} value={s.time}
                  onChange={(e) => setInv({ ...inv, program: inv.program.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} />
                <input className={field} value={s.label} placeholder="Étape (ex. Dîner)"
                  onChange={(e) => setInv({ ...inv, program: inv.program.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                <button aria-label="Supprimer l'étape" className="px-2 text-muted-foreground"
                  onClick={() => setInv({ ...inv, program: inv.program.filter((_, j) => j !== i) })}>✕</button>
              </div>
            ))}
            <button className="rounded-full border px-4 py-1.5 text-sm"
              onClick={() => setInv({ ...inv, program: [...inv.program, { time: "", label: "" }] })}>+ Ajouter une étape</button>
          </section>

          <section className="space-y-3 rounded-md border bg-card p-5">
            <h2 className="text-xl">7. Musique d'ambiance (facultatif)</h2>
            <p className="text-xs text-muted-foreground">
              Fournissez un fichier audio instrumental (MP3 ou OGG, piano doux ou cordes, 2–4 min)
              dont la licence permet cet usage, hébergé en ligne. Sans adresse de piste, aucun lecteur
              ne s'affiche sur l'invitation.
            </p>
            <MusicAdvisor eventType={inv.type} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={inv.music?.enabled ?? false}
                onChange={(e) => setInv({ ...inv, music: { enabled: e.target.checked, url: inv.music?.url ?? "", volume: inv.music?.volume ?? 0.25 } })} />
              Activer la musique
            </label>
            {inv.music?.enabled && (
              <>
                <label className="block text-sm">Adresse de la piste (fichier MP3/OGG ou lien YouTube)
                  <input className={field} value={inv.music.url} placeholder="https://…/piano-doux.mp3 ou https://youtube.com/watch?v=…"
                    onChange={(e) => setInv({ ...inv, music: { ...inv.music!, url: e.target.value } })} />
                </label>
                {parseYouTubeId(inv.music.url) && (
                  <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                    Lien YouTube reconnu : un mini-lecteur visible s'affichera en bas de l'invitation
                    (YouTube interdit de masquer ses vidéos). N'utilisez qu'une musique dont vous
                    avez les droits — par exemple une piste de la YouTube Audio Library.
                  </p>
                )}
                <label className="block text-sm">Volume initial — {Math.round((inv.music.volume ?? 0.25) * 100)} %
                  <input type="range" min={5} max={100} value={Math.round((inv.music.volume ?? 0.25) * 100)}
                    aria-label="Volume initial de la musique"
                    onChange={(e) => setInv({ ...inv, music: { ...inv.music!, volume: Number(e.target.value) / 100 } })}
                    className="w-full accent-[oklch(0.52_0.1_12)]" />
                </label>
                {inv.music.url.trim() ? (
                  parseYouTubeId(inv.music.url) ? (
                    <iframe
                      title="Préécoute de la piste YouTube"
                      src={`https://www.youtube-nocookie.com/embed/${parseYouTubeId(inv.music.url)}`}
                      className="aspect-video w-full rounded-md"
                      allow="encrypted-media; picture-in-picture"
                      loading="lazy"
                    />
                  ) : (
                    <audio controls preload="none" src={inv.music.url} className="w-full">Préécoute de la piste</audio>
                  )
                ) : (
                  <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                    Aucune piste configurée : le lecteur restera masqué sur l'invitation.
                  </p>
                )}
              </>
            )}
          </section>

          <section className="space-y-3 rounded-md border bg-card p-5">
            <h2 className="text-xl">8. Confirmation de présence (RSVP)</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">Date limite de réponse<input type="date" className={field} value={inv.rsvpDeadline ?? ""} onChange={set("rsvpDeadline")} /></label>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" checked={inv.allowGuests ?? false}
                  onChange={(e) => setInv({ ...inv, allowGuests: e.target.checked })} />
                Autoriser les accompagnants
              </label>
            </div>
            <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
              Mode démonstration : le formulaire est visible par vos invités, mais les réponses ne sont
              pas encore enregistrées. L'activation du service de réponses est prévue prochainement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl">9. Enveloppe digitale</h2>
            <label className="block text-sm">Message<textarea rows={2} className={field} value={inv.giftNote} onChange={set("giftNote")} /></label>
            {inv.payments.map((p, i) => {
              const upd = (k: keyof typeof p, v: string) =>
                setInv({ ...inv, payments: inv.payments.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
              return (
                <div key={i} className="grid gap-2 rounded-md border bg-card p-3 sm:grid-cols-[150px_1fr_1fr_auto]">
                  <select className={field} value={p.provider} onChange={(e) => upd("provider", e.target.value)}>
                    {PROVIDERS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                  <input className={field} value={p.number} placeholder="Numéro ou RIB" onChange={(e) => upd("number", e.target.value)} />
                  <input className={field} value={p.holder} placeholder="Titulaire" onChange={(e) => upd("holder", e.target.value)} />
                  <button aria-label="Supprimer" className="px-2 text-muted-foreground"
                    onClick={() => setInv({ ...inv, payments: inv.payments.filter((_, j) => j !== i) })}>✕</button>
                </div>
              );
            })}
            <button className="rounded-full border px-4 py-1.5 text-sm"
              onClick={() => setInv({ ...inv, payments: [...inv.payments, { provider: "Wave", number: "", holder: "" }] })}>+ Ajouter un moyen</button>
          </section>

          <section className="rounded-md border bg-card p-5">
            <h2 className="mb-3 text-xl">10. Partager</h2>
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

        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <InvitationCard inv={inv} />
        </aside>
      </div>
      <div className="h-20 lg:hidden" aria-hidden />
      <button
        type="button"
        onClick={() => setPreview(true)}
        className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg transition active:scale-95 lg:hidden"
      >
        Voir l'aperçu
      </button>
      {preview && (
        <div role="dialog" aria-modal="true" aria-label="Aperçu de l'invitation"
          className="fixed inset-0 z-50 overflow-y-auto bg-background/95 p-5 backdrop-blur lg:hidden">
          <div className="mx-auto max-w-sm">
            <button type="button" onClick={() => setPreview(false)}
              className="mb-4 ml-auto block rounded-full border bg-card px-4 py-2 text-sm">
              Fermer ✕
            </button>
            <InvitationCard inv={inv} />
          </div>
        </div>
      )}
    </div>
  );
}
