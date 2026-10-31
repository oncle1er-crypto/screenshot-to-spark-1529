/** Numéro WhatsApp : chiffres uniquement, sans « + » (format wa.me). */
export function whatsappDigits(phone: string): string {
  return phone.replace(/\D/g, "").replace(/^00/, "");
}

/** Message personnel prêt à copier/envoyer : accueil personnalisé + lien. */
export function personalInviteText(name: string, title: string, url: string, welcome = ""): string {
  const hello = welcome.trim() || `Bonjour ${name}, vous êtes invité(e) à ${title || "notre événement"}.`;
  return `${hello}\n\nVoici votre invitation personnelle, merci de confirmer votre présence : ${url}`;
}
export const whatsappInviteText = personalInviteText;

export function whatsappInviteUrl(phone: string, name: string, title: string, url: string, welcome = ""): string {
  const digits = whatsappDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(personalInviteText(name, title, url, welcome))}`;
}

export type GuestStatus = "pending" | "yes" | "no";
export function guestStatus(r: { responded?: boolean; attending: boolean }): GuestStatus {
  if (r.responded === false) return "pending";
  return r.attending ? "yes" : "no";
}

export const GUEST_GROUPS = ["Famille", "Amis", "Collègues"] as const;

export type GroupSummary = { group: string; total: number; yes: number; no: number; pending: number; people: number; status: "complete" | "partial" | "waiting" };

/** Statut global par groupe : complet quand tous ont répondu. */
export function groupSummaries(rows: { group_name?: string; responded?: boolean; attending: boolean; guests: number }[]): GroupSummary[] {
  const map = new Map<string, GroupSummary>();
  for (const r of rows) {
    const g = r.group_name?.trim() || "Sans groupe";
    const s = map.get(g) ?? { group: g, total: 0, yes: 0, no: 0, pending: 0, people: 0, status: "waiting" as const };
    s.total++;
    const st = guestStatus(r);
    if (st === "yes") { s.yes++; s.people += 1 + r.guests; } else if (st === "no") s.no++; else s.pending++;
    map.set(g, s);
  }
  return [...map.values()].map((s) => ({ ...s, status: s.pending === 0 ? "complete" : s.pending === s.total ? "waiting" : "partial" }));
}
