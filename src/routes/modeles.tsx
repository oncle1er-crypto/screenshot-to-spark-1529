import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ambianceProps } from "@/lib/ambiance";
import { InvitationCard } from "@/components/InvitationCard";
import { DEMO, THEMES, formatDate, type Invitation, type ThemeId } from "@/lib/invitation";
import { TEMPLATES, type CategoryId, type Template } from "@/lib/templates";

type Cat = { id: CategoryId; label: string; type: string; title: string; hosts: string; message: string; themes: ThemeId[]; program: { time: string; label: string }[] };

const CATS: Cat[] = [
  { id: "mariage", label: "Mariage", type: "Mariage", title: "Awa & Kouadio", hosts: "Les familles Koné et N'Guessan", message: "Ont la joie de vous convier à la célébration de leur union.",
    themes: ["royal", "romantique", "jardin", "atelier", "kraft", "polaroid", "afrique", "nature", "moderne"],
    program: [{ time: "14:00", label: "Cérémonie civile" }, { time: "16:00", label: "Bénédiction" }, { time: "20:00", label: "Dîner & soirée" }] },
  { id: "dot", label: "Dot", type: "Dot", title: "Aya & Yao", hosts: "Les familles Bamba et Kouassi", message: "Vous invitent à la cérémonie traditionnelle de la dot.",
    themes: ["afrique", "kraft", "royal", "atelier"],
    program: [{ time: "10:00", label: "Accueil des familles" }, { time: "12:00", label: "Remise de la dot" }, { time: "14:00", label: "Repas festif" }] },
  { id: "bapteme", label: "Baptême", type: "Baptême", title: "Petite Grâce", hosts: "Ses parents, Marc et Inès", message: "Sont heureux de vous convier au baptême de leur fille.",
    themes: ["romantique", "jardin", "nature", "polaroid", "atelier"],
    program: [{ time: "10:00", label: "Messe de baptême" }, { time: "12:30", label: "Déjeuner familial" }, { time: "15:00", label: "Goûter" }] },
  { id: "anniversaire", label: "Anniversaire", type: "Anniversaire", title: "Les 30 ans de Mariam", hosts: "Mariam & ses amis", message: "Venez fêter trois décennies de joie avec nous !",
    themes: ["polaroid", "moderne", "royal", "kraft", "romantique"],
    program: [{ time: "19:00", label: "Cocktail" }, { time: "20:30", label: "Dîner" }, { time: "22:00", label: "Gâteau & soirée" }] },
  { id: "pro", label: "Professionnel", type: "Conférence", title: "Abidjan Tech Summit", hosts: "ECF Events", message: "Une journée d'échanges avec les leaders de l'innovation.",
    themes: ["corporate", "moderne", "royal"],
    program: [{ time: "09:00", label: "Accueil" }, { time: "10:00", label: "Keynote" }, { time: "18:00", label: "Networking" }] },
  { id: "gala", label: "Gala", type: "Gala", title: "Gala de Charité 2027", hosts: "Fondation Lumière", message: "Une soirée d'exception au profit de l'éducation.",
    themes: ["royal", "corporate", "afrique", "moderne"],
    program: [{ time: "19:30", label: "Tapis rouge" }, { time: "20:30", label: "Dîner de gala" }, { time: "22:30", label: "Vente aux enchères" }] },
];

export const Route = createFileRoute("/modeles")({
  head: () => ({
    meta: [
      { title: "Modèles d'invitations par événement — ECF Invitations IA" },
      { name: "description", content: "Choisissez un modèle d'invitation numérique pour mariage, dot, baptême, anniversaire, gala ou événement professionnel." },
      { property: "og:title", content: "Modèles d'invitations — ECF Invitations IA" },
      { property: "og:description", content: "Mariage, dot, baptême, anniversaire, gala : trouvez le modèle parfait." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Modeles,
});

function Modeles() {
  const [cat, setCat] = useState<Cat>(CATS[0]!);
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-12">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Modèles d'invitations — <span className="font-script text-primary">{cat.label}</span></h1>
          <p className="mt-3 text-muted-foreground">Création gratuite · Changez de modèle à tout moment pendant l'édition</p>
          <Link to="/elite" className="mt-2 mr-4 inline-block text-sm font-semibold text-primary underline">✦ Espace Élite — invitations cinématographiques</Link>
          <Link to="/gabarits" className="mt-2 inline-block text-sm text-primary underline">Imprimer les gabarits papier épais (avec traits de coupe)</Link>
        </div>
        <div role="tablist" aria-label="Type d'événement" className="mt-8 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => (
            <button key={c.id} role="tab" aria-selected={c.id === cat.id} onClick={() => setCat(c)}
              className={`min-h-11 rounded-full border px-5 text-sm transition ${c.id === cat.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {TEMPLATES.filter((t) => t.cats.includes(cat.id)).map((t, i) => <TemplateTile key={cat.id + t.id} cat={cat} theme={t.theme} tpl={t} badge={i < 2 ? "Nouveau" : undefined} />)}
          {cat.themes.map((t, i) => <TemplateTile key={cat.id + t} cat={cat} theme={t} badge={i === 0 ? "Populaire" : undefined} />)}
        </div>
      </main>
    </div>
  );
}

function ambStyle(t: Template) { return ambianceProps(t.ambiance).style; }

function TemplateTile({ cat, theme, badge, tpl }: { cat: Cat; theme: ThemeId; badge?: string | undefined; tpl?: Template | undefined }) {
  const base = THEMES.find((t) => t.id === theme)!;
  const meta = tpl ? { ...base, name: tpl.name, desc: tpl.ambiance.musicStyle } : base;
  const inv: Invitation = { ...DEMO, theme, type: cat.type, title: cat.title, hosts: cat.hosts, message: cat.message, program: cat.program, ambiance: tpl?.ambiance, tpl: tpl?.id, cover: undefined, photos: [] };
  return (
    <Link to="/creer" search={{ theme, type: cat.type, ...(tpl ? { tpl: tpl.id } : {}) }} aria-label={`Créer avec le modèle ${meta.name}`}
      className="tpl-tile group relative block aspect-[9/16] overflow-hidden rounded-xl border bg-card shadow-sm transition hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary">
      <div className={`tpl-scroll theme-${theme} ${tpl ? "amb" : ""}`} style={tpl ? ambStyle(tpl) : undefined}>
        <InvitationCard inv={inv} />
        <div className="inv space-y-4 px-[8%] py-8 text-center">
          <p className="inv-accent text-[0.6rem] uppercase tracking-[0.35em]">Programme</p>
          {cat.program.map((s) => (
            <div key={s.time} className="inv-border border-b pb-2">
              <p className="font-display text-lg">{s.time}</p>
              <p className="text-xs opacity-80">{s.label}</p>
            </div>
          ))}
          <p className="inv-accent pt-4 text-[0.6rem] uppercase tracking-[0.35em]">Lieu</p>
          <p className="text-sm font-semibold">{inv.place}</p>
          <p className="text-xs opacity-70">{formatDate(inv.date)}</p>
          <p className="inv-accent pt-4 text-[0.6rem] uppercase tracking-[0.35em]">Confirmez votre présence</p>
          <div className="inv-border mx-auto rounded-full border px-4 py-2 text-xs">Je serai présent(e)</div>
        </div>
      </div>
      {badge && <span className="absolute right-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-[0.65rem] font-semibold text-primary-foreground">{badge}</span>}
      <div className="cover-scrim pointer-events-none absolute inset-x-0 bottom-0 h-1/3 opacity-0 transition group-hover:opacity-100" aria-hidden />
      <div className="cover-float pointer-events-none absolute inset-x-0 bottom-0 border-0 p-3 opacity-0 transition group-hover:opacity-100">
        <p className="text-sm font-semibold">{meta.name}</p>
        <p className="text-[0.65rem] opacity-90">{meta.tier === "premium" ? "Premium" : "Standard"} · {meta.desc}</p>
      </div>
    </Link>
  );
}
