export type ThemeId = "royal" | "romantique" | "nature" | "moderne" | "afrique" | "corporate";

export const THEMES: { id: ThemeId; name: string; desc: string }[] = [
  { id: "royal", name: "Royal", desc: "Noir profond, or, bordeaux" },
  { id: "romantique", name: "Romantique", desc: "Rose poudré, champagne" },
  { id: "nature", name: "Nature", desc: "Vert sauge, crème" },
  { id: "moderne", name: "Moderne", desc: "Blanc, noir, argent" },
  { id: "afrique", name: "Tradition africaine", desc: "Motifs géométriques" },
  { id: "corporate", name: "Corporate", desc: "Bleu nuit, métal" },
];

export const EVENT_TYPES = [
  "Mariage", "Anniversaire", "Baptême", "Dot", "Conférence", "Gala", "Événement professionnel", "Autre événement",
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
};

export const DEMO: Invitation = {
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
};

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
    return { ...DEMO, ...JSON.parse(new TextDecoder().decode(bytes)) };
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
