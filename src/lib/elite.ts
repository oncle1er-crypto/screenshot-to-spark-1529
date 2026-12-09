import envBordeaux from "@/assets/elite/env-bordeaux.jpg";
import envIvory from "@/assets/elite/env-ivory.jpg";
import envSage from "@/assets/elite/env-sage.jpg";
import sceneDrapes from "@/assets/elite/scene-drapes.jpg";
import sceneAnge from "@/assets/tpl/anges.jpg";
import sceneVilla from "@/assets/elite/scene-villa.jpg";
import videoDrapes from "@/assets/elite/scene-drapes.mp4.asset.json";
import videoVilla from "@/assets/elite/scene-villa.mp4.asset.json";
import webmDrapes from "@/assets/elite/scene-drapes.webm.asset.json";
import webmVilla from "@/assets/elite/scene-villa.webm.asset.json";

export type EliteId = "dentelle" | "lustres" | "domaine" | "ange";

export type EliteModel = {
  id: EliteId;
  name: string;
  tagline: string;
  envelope: string;
  /** zoom applied to the envelope photo so it fills the screen */
  envZoom: number;
  scene: string | null;
  /** optional ambient video loop played over the scene still */
  video?: string;
  webm?: string;
  /** palette used by the cinematic player */
  bg: string; paper: string; ink: string; paperInk: string; accent: string; seal: string; sealInk: string;
  opening: "gatefold" | "flap";
  /** univers de l'événement : adapte les phrases du lecteur */
  kind?: "mariage" | "bapteme";
  /** phrase d'introduction révélée sur la scène et la première page */
  kicker?: string;
};

export const ELITE: EliteModel[] = [
  { id: "dentelle", name: "Dentelle Bordeaux", tagline: "Enveloppe découpée façon dentelle, papier à bords frangés, calligraphie tracée.",
    envelope: envBordeaux, envZoom: 1.12, scene: null,
    bg: "#4a1f26", paper: "#efe7da", ink: "#7a2633", paperInk: "#7a2633", accent: "#b8908f", seal: "#c9a24a", sealInk: "#7a5a1c", opening: "gatefold" },
  { id: "lustres", name: "Drapés & Lustres", tagline: "Soies dorées, lustres de cristal et monogramme lumineux.",
    envelope: envIvory, envZoom: 1.9, scene: sceneDrapes, video: videoDrapes.url, webm: webmDrapes.url,
    bg: "#2a2114", paper: "#f6efe0", ink: "#f4e6c4", paperInk: "#7d5f28", accent: "#d9bf86", seal: "#f3eee3", sealInk: "#9c8e74", opening: "flap" },
  { id: "domaine", name: "Domaine des Jardins", tagline: "Villa dans la vallée, fleurs au premier plan, travelling de caméra.",
    envelope: envSage, envZoom: 1.9, scene: sceneVilla, video: videoVilla.url, webm: webmVilla.url,
    bg: "#e9e6db", paper: "#f7f3ea", ink: "#8a2346", paperInk: "#8a2346", accent: "#5f7a55", seal: "#b85c6c", sealInk: "#7a2e3c", opening: "flap" },
  { id: "ange", name: "Petit Ange", tagline: "Enveloppe ivoire, plumes de colombe, halo d'or et lumière céleste.",
    envelope: envIvory, envZoom: 1.9, scene: sceneAnge,
    bg: "#3b3325", paper: "#f8f2e6", ink: "#5c4a2f", paperInk: "#6b5636", accent: "#b08a4a", seal: "#c9a24a", sealInk: "#7a5a1c", opening: "flap",
    kind: "bapteme", kicker: "Baptême de notre enfant" },
];

export const ELITE_BY_ID: Record<string, EliteModel> = Object.fromEntries(ELITE.map((m) => [m.id, m]));

export type EliteData = { a: string; b: string; date: string; place: string };
export const ELITE_DEFAULT: EliteData = { a: "Awa", b: "Kouadio", date: "Samedi 24 avril 2027 · 15h00", place: "Domaine de la Lagune, Assinie" };
export const ELITE_BAPTEME_DEFAULT: EliteData = { a: "Grâce", b: "", date: "Samedi 12 juin 2027 · 11h00", place: "Cathédrale Saint-Paul, Abidjan" };

export function monogram(d: EliteData) {
  const first = (d.a.trim()[0] ?? "A").toUpperCase();
  const rest = d.b.trim() || d.a.trim().split(/\s+/)[1] || "";
  return `${first}${(rest[0] ?? "").toUpperCase()}`;
}

/** Contenu visible d'une invitation dans le lecteur Élite (respecte les rubriques masquées). */
export function eliteSections(input: import("@/lib/invitation").Invitation) {
  const inv = input.hidden?.length ? { ...input, ...(input.hidden.includes("program") ? { program: [] } : {}), ...(input.hidden.includes("photos") ? { photos: [] } : {}), ...(input.hidden.includes("reception") ? { receptionPlace: "", receptionAddress: "" } : {}), ...(input.hidden.includes("gift") ? { payments: [] } : {}) } : input;
  const has = (k: string) => !(input.hidden ?? []).includes(k as never);
  return {
    program: inv.program.filter((p) => p.label.trim()),
    photos: (inv.photos ?? []).filter((p) => p.trim()),
    payments: inv.payments.filter((p) => p.number.trim()),
    reception: [inv.receptionPlace, inv.receptionAddress].filter((s) => s?.trim()).join(" — "),
    families: inv.families?.trim() ?? "",
    message: inv.message.trim(),
    dress: inv.dress.trim(),
    giftNote: has("gift") ? inv.giftNote.trim() : "",
    mapQuery: [inv.place, inv.address].filter((s) => s.trim()).join(", "),
    music: inv.music?.enabled && inv.music.url ? inv.music : null,
    rsvp: has("rsvp"),
    guestbook: has("guestbook"),
  };
}
