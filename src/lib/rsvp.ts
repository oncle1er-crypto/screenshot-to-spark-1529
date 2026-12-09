/** Identifiant réservé aux aperçus : jamais de réponse réellement enregistrée. */
export const DEMO_INVITATION_ID = "demo";

/** Décode le contenu base64url d'une invitation (format partagé par les liens). */
function decodeCode(code: string): Record<string, unknown> | null {
  try {
    const b = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(b, (c) => c.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Date limite de réponse stockée dans une invitation encodée, si présente. */
export function invitationDeadlineFromCode(code: string | null | undefined): string | null {
  if (!code) return null;
  const deadline = decodeCode(code)?.["rsvpDeadline"];
  return typeof deadline === "string" && /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null;
}

/** Les réponses en ligne sont closes à partir du lendemain de la date limite (Abidjan = UTC). */
export function isRsvpClosed(deadline: string | null | undefined, now = new Date()): boolean {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  return now.toISOString().slice(0, 10) > deadline;
}

/** Compare les noms sans tenir compte de la casse ni des espaces superflus. */
export function normalizeGuestName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

export type RsvpFailure = "demo" | "closed" | "expired" | "error";
