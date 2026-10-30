export type GuestResponse = { name: string; attending: boolean; guests: number; note: string };
export function guestLinkValid(expiresAt: string, now = Date.now()) {
  return new Date(expiresAt).getTime() > now;
}
export function guestEmailDraft(email: string, name: string, title: string, url: string) {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Votre invitation — ${title}`)}&body=${encodeURIComponent(`Bonjour ${name},\n\nVoici votre invitation personnelle :\n${url}\n\nVotre nom et vos réponses sont déjà renseignés. Vous pouvez les vérifier ou les modifier.\n\nÀ bientôt !`)}`;
}