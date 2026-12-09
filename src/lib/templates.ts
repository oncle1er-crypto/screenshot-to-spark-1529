// Modèles supplémentaires : un décor original (IA, sans texte ni visage) + une palette/typo
// superposés à un univers existant. Les textes restent en HTML.
import type { Ambiance } from "@/lib/ambiance";
import type { Invitation, ThemeId } from "@/lib/invitation";
import sauge from "@/assets/tpl/sauge.jpg";
import violette from "@/assets/tpl/violette.jpg";
import emeraude from "@/assets/tpl/emeraude.jpg";
import porcelaine from "@/assets/tpl/porcelaine.jpg";
import orangeraie from "@/assets/tpl/orangeraie.jpg";
import hortensia from "@/assets/tpl/hortensia.jpg";
import minuit from "@/assets/tpl/minuit.jpg";
import bassam from "@/assets/tpl/bassam.jpg";
import wax from "@/assets/tpl/wax.jpg";
import nuage from "@/assets/tpl/nuage.jpg";
import fete from "@/assets/tpl/fete.jpg";
import deco from "@/assets/tpl/deco.jpg";
import tech from "@/assets/tpl/tech.jpg";
import tournesol from "@/assets/tpl/tournesol.jpg";
import anges from "@/assets/tpl/anges.jpg";
import aube from "@/assets/tpl/aube.jpg";
import rose from "@/assets/tpl/rose.jpg";

export type CategoryId = "mariage" | "dot" | "bapteme" | "anniversaire" | "pro" | "gala";

/** Animation d'ambiance propre aux décors de baptême. */
export type MotionId = "plumes" | "lumiere" | "petales";
export const MOTION_LABEL: Record<MotionId, string> = {
  plumes: "Plumes de colombe et halo doré",
  lumiere: "Rayons célestes et perles de lumière",
  petales: "Pétales suspendus et lueurs rosées",
};

export type Template = {
  id: string;
  name: string;
  theme: ThemeId;
  art: string;
  cats: CategoryId[];
  ambiance: Ambiance;
  motion?: MotionId;
};

const amb = (name: string, bg: string, fg: string, accent: string, env: string, display: Ambiance["display"], script: Ambiance["script"], musicStyle: string): Ambiance =>
  ({ name, why: "Modèle de la galerie", bg, fg, accent, env, display, script, musicStyle, searchTerms: [] });

export const TEMPLATES: Template[] = [
  { id: "sauge", name: "Couronne Sauge", theme: "romantique", art: sauge, cats: ["mariage", "bapteme", "dot"], ambiance: amb("Couronne Sauge", "#f6f2e8", "#3f4a3a", "#6f8a5c", "#dfe6d3", "cormorant", "parisienne", "Guitare folk douce") },
  { id: "violette", name: "Velours Violette", theme: "royal", art: violette, cats: ["mariage", "anniversaire", "gala"], ambiance: amb("Velours Violette", "#22122b", "#f4e9f7", "#d8b26a", "#3a1f47", "cormorant", "greatvibes", "Cordes romantiques") },
  { id: "emeraude", name: "Émeraude & Magnolia", theme: "royal", art: emeraude, cats: ["mariage", "dot", "gala"], ambiance: amb("Émeraude", "#0f3b25", "#f5f1e6", "#d4b46a", "#164d31", "cormorant", "greatvibes", "Piano & quatuor") },
  { id: "porcelaine", name: "Porcelaine Bleue", theme: "romantique", art: porcelaine, cats: ["mariage", "bapteme", "anniversaire"], ambiance: amb("Porcelaine", "#faf7ef", "#1f3a7a", "#2c4fa3", "#dfe6f5", "cormorant", "parisienne", "Harpe classique") },
  { id: "orangeraie", name: "Orangeraie", theme: "romantique", art: orangeraie, cats: ["mariage", "anniversaire", "dot"], ambiance: amb("Orangeraie", "#fbf4e6", "#6b3415", "#c8641e", "#f6dfc4", "lora", "parisienne", "Bossa nova") },
  { id: "hortensia", name: "Hortensias", theme: "jardin", art: hortensia, cats: ["mariage", "bapteme"], ambiance: amb("Hortensias", "#eaf1fb", "#1d3461", "#3d63b8", "#d4e2f6", "lora", "greatvibes", "Piano aérien") },
  { id: "minuit", name: "Baroque Minuit", theme: "royal", art: minuit, cats: ["mariage", "gala", "pro"], ambiance: amb("Baroque Minuit", "#0b1638", "#f3ecd9", "#d6b25e", "#14224f", "cormorant", "greatvibes", "Orchestre solennel") },
  { id: "bassam", name: "Aquarelle Grand-Bassam", theme: "nature", art: bassam, cats: ["mariage", "anniversaire", "bapteme"], ambiance: amb("Grand-Bassam", "#f3f7fa", "#20415a", "#c0613b", "#dbe9f1", "lora", "caveat", "Highlife acoustique") },
  { id: "wax", name: "Wax & Cauris", theme: "afrique", art: wax, cats: ["dot", "mariage", "anniversaire"], ambiance: amb("Wax & Cauris", "#e9c27a", "#2b1a0e", "#8a2f12", "#d9a95c", "montserrat", "pattaya", "Coupé-décalé / Zouglou festif") },
  { id: "nuage", name: "Petit Nuage", theme: "nature", art: nuage, cats: ["bapteme", "anniversaire"], ambiance: amb("Petit Nuage", "#f4f8fc", "#2c4560", "#4f7196", "#e2ecf6", "lora", "parisienne", "Berceuse au piano") },
  { id: "anges", name: "Béni des Anges", theme: "romantique", art: anges, cats: ["bapteme", "anniversaire"], motion: "plumes", ambiance: amb("Béni des Anges", "#f7f2e7", "#4a4030", "#8a6a2f", "#ece0c9", "cormorant", "greatvibes", "Harpe, berceuse et chœur d'enfants") },
  { id: "aube", name: "Aube Céleste", theme: "jardin", art: aube, cats: ["bapteme"], motion: "lumiere", ambiance: amb("Aube Céleste", "#eef4fb", "#2e4a63", "#4f7196", "#dce9f7", "lora", "parisienne", "Piano aérien et nappes célestes") },
  { id: "rose", name: "Rose & Lumière", theme: "romantique", art: rose, cats: ["bapteme", "anniversaire"], motion: "petales", ambiance: amb("Rose & Lumière", "#fbf2f0", "#5a3436", "#9a4f5b", "#f2dcd9", "cormorant", "parisienne", "Piano tendre et violoncelle") },
  { id: "fete", name: "Ballons & Confettis", theme: "moderne", art: fete, cats: ["anniversaire", "gala"], ambiance: amb("Ballons", "#fbe3da", "#4a1430", "#c2185b", "#f6cfc2", "montserrat", "pattaya", "Afrobeats festif") },
  { id: "deco", name: "Art déco Champagne", theme: "royal", art: deco, cats: ["gala", "anniversaire", "pro"], ambiance: amb("Art déco", "#0b0b0b", "#f5ecd7", "#d4af61", "#1c1a16", "montserrat", "greatvibes", "Jazz swing") },
  { id: "tech", name: "Vague Tech", theme: "corporate", art: tech, cats: ["pro"], ambiance: amb("Vague Tech", "#f6fafd", "#0c2a43", "#0b74c4", "#dceaf5", "manrope", "caveat", "Électro ambient") },
  { id: "tournesol", name: "Tournesols", theme: "nature", art: tournesol, cats: ["anniversaire", "bapteme", "mariage"], ambiance: amb("Tournesols", "#fbf5e6", "#4a3410", "#b7791f", "#f3e3bd", "lora", "caveat", "Pop acoustique") },
];

export const TEMPLATE_BY_ID: Record<string, Template> = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));

/** Aperçu de la galerie : les décors de baptême montrent un prénom d'enfant, jamais des mariés. */
export const BAPTEME_DEMO: Pick<Invitation, "type" | "title" | "hosts" | "message"> = {
  type: "Baptême",
  title: "Petite Grâce",
  hosts: "Ses parents, Marc et Inès",
  message: "Sont heureux de vous convier au baptême de leur fille.",
};

export function demoForTemplate(tpl: Template | undefined): Partial<Invitation> {
  return tpl && tpl.cats.includes("bapteme") && !tpl.cats.includes("mariage") ? BAPTEME_DEMO : {};
}

/** Décor du modèle choisi (s'il y en a un). */
export function templateArt(inv: Pick<Invitation, "tpl">): string | undefined {
  return inv.tpl ? TEMPLATE_BY_ID[inv.tpl]?.art : undefined;
}
