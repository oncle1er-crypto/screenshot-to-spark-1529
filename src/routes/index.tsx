import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { DEMO, encodeInvitation } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";
import { ModelSheet } from "@/components/ModelSheet";
import { ModelCarousel } from "@/components/ModelCarousel";
import logoEcf from "@/assets/logo-ecf-light-clean.png.asset.json";
import logoEcfDark from "@/assets/logo-ecf-dark-clean.png.asset.json";
import type { ThemeId } from "@/lib/invitation";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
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
  ["Liste des invités", "Noms, statuts et livre d'or dans votre espace privé."],
  ["Version papier A4", "Carte et invitation complète prêtes à imprimer, avec traits de coupe."],
  ["Vos couleurs, votre pagne", "Scannez votre pagne : le modèle adopte ses couleurs et son motif."],
];

const PLANS = [
  { name: "Gratuit", price: "0 F CFA", note: "Pour essayer", items: ["Modèles essentiels", "Lien de partage", "Confirmation de présence"] },
  { name: "Standard", price: "2 000 F CFA", note: "Par invitation", items: ["Tous les modèles de la galerie", "Couverture IA avec votre photo", "Invitation imprimable A4", "Liste des invités et RSVP"] },
  { name: "Élite", price: "15 000 F CFA", note: "Par invitation", items: ["Modèles cinématiques Élite", "Ouverture en vidéo avec musique", "Enveloppe nominative", "Photos, itinéraire et cadeaux sur papier d'art"], featured: true },
];

const FAQ = [
  ["Faut-il savoir programmer ?", "Non. Tout se fait en quelques clics, depuis votre téléphone."],
  ["Comment mes invités reçoivent-ils l'invitation ?", "Par un simple lien, à partager sur WhatsApp, SMS ou email."],
  ["Puis-je modifier après publication ?", "Oui. Après « Sauver », vos invités voient la nouvelle version avec le même lien."],
];

function Index() {
  const [sheet, setSheet] = useState<ThemeId | null>(null);
  const [sheetTemplate, setSheetTemplate] = useState<string | undefined>();
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-6 md:grid-cols-2 md:gap-14 md:py-24">
        <div className="animate-rise">
          <p className="mb-4 text-xs uppercase md:mb-6 tracking-[0.35em] text-muted-foreground">INVITATIONS NUMÉRIQUES · BONOUA</p>
          <h1 className="text-4xl leading-[1.05] md:text-7xl">
            Une invitation <em className="font-lobster text-[1.15em] font-normal not-italic tracking-normal text-gold-gradient">extraordinaire</em> pour chaque événement.
          </h1>
          <p className="mt-4 max-w-md text-base md:mt-6 md:text-lg text-muted-foreground">
            Créez des invitations numériques élégantes, interactives et personnalisées grâce à l'intelligence artificielle.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-9">
            <Link to="/modeles" className="rounded-full bg-primary px-7 py-3.5 text-primary-foreground hover:opacity-90">Créer mon invitation</Link>
            <Link to="/demo" className="px-4 py-3.5 underline decoration-accent underline-offset-4">
              Voir une démonstration
            </Link>
          </div>
          <div className="mt-12 flex gap-9 text-xs tracking-wide text-muted-foreground">
            <span><b className="block font-display text-2xl font-medium text-foreground">+100</b>univers graphiques</span>
            <span><b className="block font-display text-2xl font-medium text-foreground">2 min</b>pour créer</span>
            <span><b className="block font-display text-2xl font-medium text-foreground">∞</b>partages WhatsApp</span>
          </div>
        </div>
        <div className="relative order-first mx-auto w-full max-w-[300px] pb-6 md:order-none md:max-w-md md:pb-0">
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

      <section id="modeles" className="border-t py-16">
        <div className="mx-auto max-w-6xl px-5 text-center">
          <h2 className="text-3xl md:text-4xl">Les plus populaires <span className="font-script text-primary">Modèles de faire-part</span></h2>
          <p className="mt-3 text-muted-foreground">Découvrez de magnifiques modèles de faire-part</p>
        </div>
        <div className="mt-8 px-2">
          <ModelCarousel onOpen={(theme, tpl) => { setSheet(theme); setSheetTemplate(tpl); }} />
        </div>
        <ModelSheet theme={sheet} tpl={sheetTemplate} onClose={() => setSheet(null)} />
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
          <h2 className="text-center text-4xl md:text-5xl">Trois formules, en F CFA</h2>
          <p className="mt-3 text-center text-muted-foreground">Payez une seule fois, par invitation. Sans abonnement.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.name} className={`rounded-md border p-8 ${p.featured ? "bg-primary text-primary-foreground shadow-luxe" : "bg-card"}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-3xl">{p.name}</h3>
                  {p.featured && <span className="rounded-full border border-current/30 px-2 py-0.5 text-xs uppercase tracking-wide">Recommandé</span>}
                </div>
                <p className="mt-1 text-sm opacity-70">{p.price} · {p.note}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {p.items.map((i) => <li key={i}>✦ {i}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Aucun paiement en ligne pour l'instant : les formules décrivent le service compris, et toutes les fonctions restent accessibles.
          </p>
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
        <p className="flex justify-center">
          <span className="inline-block">
            <img src={logoEcf.url} alt="ECF Invitations" width={1708} height={400} className="h-12 w-auto sm:h-14 dark:hidden" loading="lazy" /><img src={logoEcfDark.url} alt="ECF Invitations" width={1708} height={400} className="hidden h-12 w-auto sm:h-14 dark:block" loading="lazy" />
          </span>
        </p>
        <p className="mt-3">© {new Date().getFullYear()} — Bonoua, Côte d'Ivoire</p>
      </footer>
    </div>
  );
}

