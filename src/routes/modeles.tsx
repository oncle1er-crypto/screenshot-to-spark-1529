import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ModelPreview } from "@/components/ModelPreview";
import { DEMO, THEMES, type Invitation, type ThemeId } from "@/lib/invitation";
import { TEMPLATES, type CategoryId, type Template } from "@/lib/templates";
import { Button } from "@/components/ui/button";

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
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Modèles d'invitations par événement — ECF Invitations IA" },
      { name: "description", content: "Parcourez les modèles d'invitations par événement et choisissez leur décor avant de personnaliser les textes, photos et couleurs." },
      { property: "og:title", content: "Modèles d'invitations — ECF Invitations IA" },
      { property: "og:description", content: "Mariage, dot, baptême, anniversaire, gala : découvrez les décors de chaque modèle et personnalisez votre préféré." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Modeles,
});

function Modeles() {
  const [cat, setCat] = useState<Cat>(() => {
    const first = CATS[0];
    if (!first) throw new Error("Missing event categories");
    return first;
  });
  const templates = TEMPLATES.filter((t) => t.cats.includes(cat.id));
  const models = THEMES.filter((t) => cat.themes.includes(t.id) || templates.some((decor) => decor.theme === t.id));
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
            <Button variant="outline" key={c.id} role="tab" aria-selected={c.id === cat.id} onClick={() => setCat(c)}
              className={`min-h-11 rounded-full border px-5 text-sm transition ${c.id === cat.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}>
              {c.label}
            </Button>
          ))}
        </div>
        <div key={cat.id} className="mt-10 space-y-12">
          {models.map((model) => {
            const decors = templates.filter((t) => t.theme === model.id);
            return (
              <section key={model.id} aria-label={`Décors du modèle ${model.name}`} className="border-t pt-6">
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl">{model.name}</h2>
                  <span className="text-sm text-muted-foreground">{decors.length + 1} {decors.length ? "décors" : "décor"} · {model.tier === "premium" ? "Premium" : "Standard"}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                  <TemplateTile cat={cat} theme={model.id} />
                  {decors.map((decor) => <TemplateTile key={decor.id} cat={cat} theme={model.id} tpl={decor} />)}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function TemplateTile({ cat, theme, tpl }: { cat: Cat; theme: ThemeId; tpl?: Template | undefined }) {
  const base = THEMES.find((t) => t.id === theme);
  if (!base) return null;
  const meta = tpl ? { ...base, name: tpl.name, desc: tpl.ambiance.musicStyle } : base;
  const inv: Invitation = { ...DEMO, theme, type: cat.type, title: cat.title, hosts: cat.hosts, message: cat.message, program: cat.program, ambiance: tpl?.ambiance, tpl: tpl?.id, cover: undefined, photos: [] };
  return (
    <Link to="/creer" search={{ theme, type: cat.type, ...(tpl ? { tpl: tpl.id } : {}) }} aria-label={`Personnaliser ${meta.name} — ${tpl ? "décor" : "décor original"}`}
      className="group block min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      <div className="tpl-tile relative aspect-[9/16] overflow-hidden rounded-lg border bg-card shadow-sm transition group-hover:shadow-xl">
      <div className="tpl-scroll">
        <ModelPreview inv={inv} />
      </div>
      </div>
      <div className="pt-3">
        <p className="break-words text-sm font-semibold group-hover:text-primary">{tpl ? meta.name : "Décor original"}</p>
        <p className="mt-1 text-xs text-muted-foreground">{tpl ? tpl.ambiance.name : base.name}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">Personnaliser <span aria-hidden>↗</span></span>
      </div>
    </Link>
  );
}
