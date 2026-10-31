/** Numéro WhatsApp : chiffres uniquement, sans « + » (format wa.me). */
export function whatsappDigits(phone: string): string {
  return phone.replace(/\D/g, "").replace(/^00/, "");
}

export function whatsappInviteText(name: string, title: string, url: string): string {
  return `Bonjour ${name}, vous êtes invité(e) à ${title || "notre événement"}. Voici votre invitation personnelle, merci de confirmer votre présence : ${url}`;
}

export function whatsappInviteUrl(phone: string, name: string, title: string, url: string): string {
  const digits = whatsappDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(whatsappInviteText(name, title, url))}`;
}

export type GuestStatus = "pending" | "yes" | "no";
export function guestStatus(r: { responded?: boolean; attending: boolean }): GuestStatus {
  if (r.responded === false) return "pending";
  return r.attending ? "yes" : "no";
}
