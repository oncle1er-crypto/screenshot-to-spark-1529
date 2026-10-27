export type ThemeId = "royal" | "romantique" | "nature" | "moderne" | "afrique" | "corporate";

export type ThemeTier = "standard" | "premium";

export const THEMES: { id: ThemeId; name: string; desc: string; tier: ThemeTier }[] = [
  { id: "royal", name: "Royal Gold", desc: "Noir profond & floraux dorés", tier: "premium" },
  { id: "romantique", name: "Romantic Bloom", desc: "Pivoines & soie blush", tier: "premium" },
  { id: "nature", name: "Nature", desc: "Vert sauge, crème", tier: "standard" },
  { id: "moderne", name: "Moderne", desc: "Blanc, noir, argent", tier: "standard" },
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

export const PROVIDERS = ["Wave", "Orange Money", "MTN MoMo", "Moov Money", "Virement bancaire"];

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
