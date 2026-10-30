import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { DEMO, THEMES, encodeInvitation } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";
import { ModelSheet } from "@/components/ModelSheet";
import type { ThemeId } from "@/lib/invitation";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ECF Invitations IA — Invitations numériques premium" },
      { name: "description", content: "Créez des invitations numériques élégantes, animées et personnalisées pour mariages, dots, galas et événements en Côte d'Ivoire." },
      { property: "og:title", content: "ECF Invitations IA — Invitations numériques premium" },
      { property: "og:description", content: "Des invitations élégantes, interactives et personnalisées grâce à l'intelligence artificielle." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const demoCode = encodeInvitation(DEMO);

const STEPS = [
  ["01", "Choisissez", "Votre type d'événement et un univers graphique parmi nos modèles."],
  ["02", "Personnalisez", "Noms, date, lieu, programme : l'aperçu se met à jour en direct."],
  ["03", "Partagez", "Envoyez un lien par WhatsApp. Vos invités ouvrent une enveloppe animée."],
];

const FEATURES = [
  ["Enveloppe virtuelle", "Une ouverture cinématographique au nom de chaque invité."],
  ["Confirmation de présence", "Vos invités répondent en un geste, vous suivez en temps réel."],
  ["Textes par l'IA", "Des formulations élégantes générées pour votre événement."],
  ["Contrôle d'accès", "QR code personnel scanné à l'entrée de l'événement."],
  ["Paiement local", "Mobile Money et cartes, prix en FCFA."],
  ["Multilingue", "Français, anglais et plus, pour vos invités du monde entier."],
];

const PLANS = [
  { name: "Standard", price: "À définir", items: ["Modèles essentiels", "Lien de partage", "Confirmation de présence"] },
  { name: "Premium", price: "À définir", items: ["Tous les modèles et animations", "Enveloppe nominative", "Textes IA", "QR code d'accès"], featured: true },
];

const FAQ = [
  ["Faut-il savoir programmer ?", "Non. Tout se fait en quelques clics, depuis votre téléphone."],
  ["Comment mes invités reçoivent-ils l'invitation ?", "Par un simple lien, à partager sur WhatsApp, SMS ou email."],
  ["Puis-je modifier après publication ?", "Oui, vos changements sont visibles immédiatement par vos invités."],
];

function Index() {
  const [sheet, setSheet] = useState<ThemeId | null>(null);
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 md:grid-cols-2 md:py-24">
        <div className="animate-rise">
          <p className="mb-6 text-xs uppercase tracking-[0.35em] text-muted-foreground">Invitations numériques · Abidjan</p>
          <h1 className="text-5xl leading-[1.02] md:text-7xl">
            Chaque événement mérite une invitation <em className="text-gold-gradient">extraordinaire.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground">
            Créez des invitations numériques élégantes, interactives et personnalisées grâce à l'intelligence artificielle.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/modeles" className="rounded-full bg-primary px-7 py-3.5 text-primary-foreground hover:opacity-90">Créer mon invitation</Link>
            <a href="#modeles" className="rounded-full border border-foreground/30 px-7 py-3.5 hover:border-foreground">Explorer les modèles</a>
            <Link to="/invitation" search={{ d: demoCode, n: "Aya Diallo" }} className="px-4 py-3.5 underline decoration-accent underline-offset-4">
              Voir une démonstration
            </Link>
          </div>
          <OpenInvitation />
          <div className="mt-12 flex gap-9 text-xs tracking-wide text-muted-foreground">
            <span><b className="block font-display text-2xl font-medium text-foreground">{THEMES.length}</b>univers graphiques</span>
            <span><b className="block font-display text-2xl font-medium text-foreground">2 min</b>pour créer</span>
            <span><b className="block font-display text-2xl font-medium text-foreground">∞</b>partages WhatsApp</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="phone-mockup relative z-10 ml-auto w-[64%] rotate-3 animate-floaty">
            <div className="phone-screen aspect-[9/18]">
              <img src={THEME_ART.royal} alt="Invitation Royal Gold sur téléphone" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />
              <div className="cover-fg absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <p className="text-[0.55rem] uppercase tracking-[0.5em] text-accent">Mariage</p>
                <p className="mt-3 font-script text-4xl leading-tight">Awa &amp; Kouadio</p>
                <div className="my-3 h-px w-14 bg-accent" />
                <p className="font-display text-sm tracking-[0.2em]">14 · 02 · 2027</p>
              </div>
            </div>
          </div>
          <div className="phone-mockup absolute -bottom-8 left-0 w-[52%] -rotate-6 opacity-95 brightness-[0.92]">
            <div className="phone-screen aspect-[9/18]">
              <img src={THEME_ART.romantique} alt="" loading="lazy" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="font-script text-3xl" style={{ color: "oklch(0.45 0.05 30)" }}>A &amp; K</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="modeles" className="border-t py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl md:text-5xl">{THEMES.length} univers, mille émotions</h2>
          <p className="mt-3 text-muted-foreground">Touchez un modèle pour découvrir sa fiche, scanner sa démo et le personnaliser. Chaque univers possède ses ornements, ses textures et sa typographie.</p>
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3">
            {THEMES.map((t) => {
              const art = THEME_ART[t.id];
              const premium = t.tier === "premium";
              return (
                <button type="button" key={t.id} onClick={() => setSheet(t.id)} aria-label={`Voir la fiche du modèle ${t.name}`} className="group text-left">
                  <div className={`theme-${t.id} relative aspect-[3/4.1] overflow-hidden rounded-2xl shadow-luxe transition duration-500 group-hover:-translate-y-2`}>
                    {art ? (
                      <img src={art} alt="" loading="lazy" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <div className="inv inv-pattern absolute inset-0" />
                    )}
                    <div className="inv inv-border absolute inset-3.5 flex flex-col items-center justify-center rounded-xl border bg-transparent text-center">
                      <p className="inv-accent text-[0.55rem] uppercase tracking-[0.45em]">{t.id === "corporate" ? "Gala" : "Mariage"}</p>
                      <p className={premium ? (t.id === "jardin" ? "mt-2 font-lora text-3xl leading-tight" : "mt-2 font-script text-4xl leading-tight") : "mt-2 font-display text-2xl italic"}>Awa &amp; Kouadio</p>
                      <p className="mt-2 font-display text-xs tracking-[0.2em]">14 · 02 · 2027</p>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-foreground/55 px-4 py-3 text-background backdrop-blur-sm">
                      <span className="text-xs tracking-wide">{t.name}</span>
                      <span className={premium ? "bg-gold-gradient rounded-full px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-primary" : "rounded-full bg-background/20 px-3 py-1 text-[0.6rem] uppercase tracking-[0.2em]"}>
                        {premium ? "Premium" : "Standard"}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">{t.desc}</p>
                </button>
              );
            })}
          </div>
          <ModelSheet theme={sheet} onClose={() => setSheet(null)} />
        </div>
      </section>

      <section id="etapes" className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl md:text-5xl">Trois étapes, c'est tout.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map(([n, t, d]) => (
              <div key={n}>
                <p className="font-display text-5xl text-gold-gradient">{n}</p>
                <h3 className="mt-3 text-2xl">{t}</h3>
                <p className="mt-2 text-sm opacity-75">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl md:text-5xl">Pensé pour vos grands moments</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([t, d]) => (
              <div key={t} className="bg-card p-7">
                <p className="text-accent">✦</p>
                <h3 className="mt-2 text-2xl">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="video" className="bg-foreground py-20 text-background">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">▶ Vidéo de faire-part</p>
            <h2 className="mt-5 text-4xl text-background md:text-5xl">Votre faire-part en <span className="font-script text-primary">Stories et Reels</span></h2>
            <p className="mt-4 text-background/70">Tout votre faire-part en une vidéo, prête pour les réseaux et à garder pour vous.</p>
            <ul className="mt-6 space-y-3 text-background/85">
              {["Full HD vertical, au bon format pour une story, un reel ou le groupe de la famille.", "Même musique, mêmes photos, mêmes mots que ce que lisent vos invités.", "Un seul clic. Aucun montage, aucune compétence vidéo.", "Modifiez l'invitation, refaites la vidéo : elle est toujours à jour.", "Se télécharge facilement sur votre appareil."].map((t) => (
                <li key={t} className="flex gap-3"><span className="text-primary">✓</span>{t}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link to="/modeles" className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground">Créer un faire-part</Link>
              <Link to="/video" search={{ d: demoCode }} className="font-semibold underline-offset-4 hover:underline">Voir la vidéo de démo</Link>
            </div>
          </div>
          <div className="text-center">
            <Link to="/video" search={{ d: demoCode }} aria-label="Ouvrir la vidéo de démonstration" className="mx-auto relative block aspect-[9/16] w-64 overflow-hidden rounded-[2.2rem] border-8 border-background/80 bg-primary/20">
              <img src={THEME_ART.royal} alt="" className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-gold">
                <span className="text-[0.6rem] uppercase tracking-[0.3em]">Mariage</span>
                <span className="font-script text-4xl">{DEMO.title}</span>
                <span className="mt-3 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground">▶ Lire</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-background/60">Environ 25 à 45 secondes, selon la longueur de l'invitation</p>
          </div>
        </div>
      </section>


      <section id="tarifs" className="border-t bg-secondary/50 py-20">
        <div className="mx-auto max-w-4xl px-5">
          <h2 className="text-center text-4xl md:text-5xl">Standard ou Premium</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PLANS.map((p) => (
              <div key={p.name} className={`rounded-md border p-8 ${p.featured ? "bg-primary text-primary-foreground shadow-luxe" : "bg-card"}`}>
                <h3 className="text-3xl">{p.name}</h3>
                <p className="mt-1 text-sm opacity-70">{p.price} FCFA</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {p.items.map((i) => <li key={i}>✦ {i}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-4xl md:text-5xl">Questions fréquentes</h2>
          <div className="mt-8 divide-y border-y">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="cursor-pointer list-none font-display text-xl">{q}</summary>
                <p className="mt-2 text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-10 text-center text-sm text-muted-foreground">
        <p className="font-display text-xl text-foreground">ECF Invitations IA</p>
        <p className="mt-2">© {new Date().getFullYear()} — Abidjan, Côte d'Ivoire</p>
      </footer>
    </div>
  );
}

/** Les invités collent le lien reçu (ou ouvrent la démo) sans passer par l'éditeur. */
function OpenInvitation() {
  const navigate = useNavigate();
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const open = (e: React.FormEvent) => {
    e.preventDefault();
    if (!link.trim()) { void navigate({ to: "/invitation", search: { d: demoCode } }); return; }
    try {
      const u = new URL(link.trim(), window.location.origin);
      const d = u.searchParams.get("d");
      if (!d) throw new Error();
      void navigate({ to: "/invitation", search: { d, n: u.searchParams.get("n") ?? undefined } });
    } catch {
      setError("Ce lien ne ressemble pas à une invitation ECF.");
    }
  };
  return (
    <form onSubmit={open} className="mt-6 flex max-w-md flex-wrap gap-2">
      <input value={link} onChange={(e) => { setLink(e.target.value); setError(""); }} aria-label="Lien de votre invitation"
        placeholder="Collez le lien reçu par WhatsApp…" className="min-w-0 flex-1 rounded-full border bg-card px-4 py-3 text-sm outline-none focus:border-accent" />
      <button type="submit" className="rounded-full bg-foreground px-6 py-3 text-sm text-background hover:opacity-90">Ouvrir</button>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </form>
  );
}
