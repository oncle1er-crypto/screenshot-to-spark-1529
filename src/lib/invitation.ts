import type { Ambiance } from "@/lib/ambiance";
import type { EliteId } from "@/lib/elite";
import { sanitizeVideo, type InvitationVideo } from "@/lib/video-upload";
import musicAsset from "@/assets/gymnopedie-cc0.mp3.asset.json";

export type ThemeId = "royal" | "romantique" | "nature" | "moderne" | "afrique" | "corporate" | "jardin" | "atelier" | "kraft" | "polaroid";

export type ThemeTier = "standard" | "premium";

export const THEMES: { id: ThemeId; name: string; desc: string; tier: ThemeTier }[] = [
  { id: "royal", name: "Royal Gold", desc: "Noir profond & floraux dorés", tier: "premium" },
  { id: "romantique", name: "Romantic Bloom", desc: "Pivoines & soie blush", tier: "premium" },
  { id: "jardin", name: "Jardin de Verre — Rose", desc: "Verre dépoli, roses poudrées & or fin", tier: "premium" },
  { id: "nature", name: "Nature", desc: "Vert sauge, crème", tier: "standard" },
  { id: "moderne", name: "Moderne", desc: "Blanc, noir, argent", tier: "standard" },
  { id: "atelier", name: "Atelier Fait Main", desc: "Papier coton, fleurs séchées & cachet de cire", tier: "premium" },
  { id: "kraft", name: "Kraft & Cachet", desc: "Papier kraft déroulé, ficelle & cachet de cire", tier: "premium" },
  { id: "polaroid", name: "Instant Polaroid", desc: "Photos instantanées, flou doux & papier déchiré", tier: "premium" },
  { id: "afrique", name: "African Heritage", desc: "Motifs kente, terracotta & or", tier: "premium" },
  { id: "corporate", name: "Corporate", desc: "Bleu nuit, métal", tier: "standard" },
];

export const PREMIUM_THEMES: ThemeId[] = THEMES.filter((t) => t.tier === "premium").map((t) => t.id);

export function isPremiumTheme(id: ThemeId): boolean {
  return PREMIUM_THEMES.includes(id);
}

export const EVENT_TYPES = [
  "Mariage", "Anniversaire", "Baptême", "Dot", "Conférence", "Gala", "Événement professionnel", "Autre événement",
];

export type ProgramStep = { time: string; label: string };
export type PaymentMethod = { provider: string; number: string; holder: string };
export type MusicPrefs = { enabled: boolean; url: string; volume: number };

export const PROVIDERS = ["Wave", "Orange Money", "MTN MoMo", "Moov Money", "Virement bancaire"];

export const TIMEZONES = [
  "Africa/Abidjan", "Africa/Dakar", "Africa/Lagos", "Africa/Douala",
  "Europe/Paris", "Europe/Brussels", "America/New_York", "Asia/Dubai",
];

export type Invitation = {
  type: string;
  title: string;
  hosts: string;
  date: string;
  time: string;
  place: string;
  address: string;
  message: string;
  dress: string;
  theme: ThemeId;
  program: ProgramStep[];
  payments: PaymentMethod[];
  giftNote: string;
  /** Phrase d'accueil de l'écran d'entrée (ex. « Cordialement invité(e) »). */
  welcome?: string;
  /** Présentation facultative des familles. */
  families?: string;
  receptionPlace?: string;
  receptionAddress?: string;
  /** URLs de photographies (galerie). */
  photos?: string[];
  /** Musique d'ambiance : piste fournie par le client, sous licence adaptée. */
  music?: MusicPrefs;
  rsvpDeadline?: string;
  allowGuests?: boolean;
  /** Fuseau horaire IANA de l'événement (défaut : celui du visiteur). */
  tz?: string;
  /** Ambiance IA superposée au modèle (couleurs, typographies, musique). */
  ambiance?: Ambiance | undefined;
  /** Couverture décorative générée par IA (sans texte ; le texte reste en HTML). */
  cover?: string | undefined;
  /** Modèle de la galerie (décor + palette) superposé à l'univers. */
  tpl?: string | undefined;
  /** Modèle cinématographique Élite (lecteur dédié). */
  elite?: EliteId | undefined;
  /** Photo du pagne de l'événement : doublure intérieure de l'enveloppe. */
  fabric?: string | undefined;
  /** Vidéo personnelle : décor animé continu derrière toute l'invitation. */
  video?: InvitationVideo | undefined;
  /** Rubriques masquées par les hôtes sur l'invitation. */
  hidden?: SectionKey[] | undefined;
  /** Identifiant public servant à enregistrer les réponses et le livre d'or. */
  id?: string;
};

export type SectionKey = "reception" | "photos" | "program" | "rsvp" | "guestbook" | "gift";

export function isHidden(inv: Invitation, k: SectionKey): boolean {
  return inv.hidden?.includes(k) ?? false;
}

/** Retire les rubriques masquées : les blocs vides disparaissent d'eux-mêmes. */
export function visibleInvitation(inv: Invitation): Invitation {
  if (!inv.hidden?.length) return inv;
  return {
    ...inv,
    ...(isHidden(inv, "reception") ? { receptionPlace: "", receptionAddress: "" } : {}),
    ...(isHidden(inv, "photos") ? { photos: [] } : {}),
    ...(isHidden(inv, "program") ? { program: [] } : {}),
    ...(isHidden(inv, "gift") ? { payments: [] } : {}),
  };
}

/** Clamp du volume initial de la musique (le brief impose 20–30 % par défaut). */
export function clampVolume(v: number | undefined): number {
  if (v === undefined || isNaN(v)) return 0.25;
  return Math.min(1, Math.max(0.05, v));
}

/** Valeurs par défaut fusionnées au décodage d'un lien (sans musique ni identifiant de démo). */
const BASE: Invitation = {
  type: "Mariage",
  title: "Awa & Kouadio",
  hosts: "Les familles Koné et N'Guessan",
  date: "2027-02-14",
  time: "16:00",
  place: "Hôtel Ivoire",
  address: "Boulevard Hassan II, Cocody, Abidjan",
  message: "Ont la joie de vous convier à la célébration de leur union.",
  dress: "Tenue de soirée — touches dorées",
  theme: "royal",
  program: [
    { time: "14:00", label: "Cérémonie civile" },
    { time: "16:00", label: "Bénédiction nuptiale" },
    { time: "18:30", label: "Cocktail & vin d'honneur" },
    { time: "20:00", label: "Dîner & soirée dansante" },
  ],
  payments: [
    { provider: "Wave", number: "+225 07 00 00 00 00", holder: "Awa Koné" },
    { provider: "Orange Money", number: "+225 07 00 00 00 01", holder: "Kouadio N'Guessan" },
  ],
  giftNote: "Votre présence est notre plus beau cadeau. Pour ceux qui le souhaitent, une enveloppe digitale est disponible.",
};

export const DEMO: Invitation = {
  ...BASE,
  /** Gymnopédie n°1 (Satie), enregistrement CC0 — Wikimedia Commons. */
  music: { enabled: true, url: musicAsset.url, volume: 0.25 },
  allowGuests: true,
  id: "demo",
};

export function randomId(len = 12): string {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(b, (x) => a[x % a.length]).join("");
}

export function encodeInvitation(inv: Invitation): string {
  const bytes = new TextEncoder().encode(JSON.stringify(inv));
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeInvitation(code: string): Invitation | null {
  try {
    const b = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(b, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Invitation>;
    return { ...BASE, ...parsed, video: sanitizeVideo(parsed.video) };
  } catch {
    return null;
  }
}

export function formatDate(d: string): string {
  if (!d) return "";
  const date = new Date(d + "T00:00:00");
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
