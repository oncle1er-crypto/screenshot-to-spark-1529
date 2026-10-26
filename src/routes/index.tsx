import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { InvitationCard } from "@/components/InvitationCard";
import { DEMO, THEMES, encodeInvitation } from "@/lib/invitation";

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
            <Link to="/creer" className="rounded-full bg-primary px-7 py-3.5 text-primary-foreground hover:opacity-90">Créer mon invitation</Link>
            <a href="#modeles" className="rounded-full border border-foreground/30 px-7 py-3.5 hover:border-foreground">Explorer les modèles</a>
            <Link to="/invitation" search={{ d: demoCode, n: "Cher invité" }} className="px-4 py-3.5 underline decoration-accent underline-offset-4">
              Voir une démonstration
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm animate-floaty">
          <InvitationCard inv={DEMO} />
        </div>
      </section>

      <section id="modeles" className="border-t py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl md:text-5xl">Six univers, mille émotions</h2>
          <p className="mt-3 text-muted-foreground">Touchez un modèle pour le personnaliser.</p>
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3">
            {THEMES.map((t) => (
              <Link key={t.id} to="/creer" search={{ theme: t.id }} className="group">
                <InvitationCard inv={{ ...DEMO, theme: t.id }} className="transition duration-500 group-hover:-translate-y-2" />
                <p className="mt-3 font-display text-xl">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </Link>
            ))}
          </div>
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
