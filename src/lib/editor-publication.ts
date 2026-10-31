import type { Invitation } from "@/lib/invitation";

/** A gallery choice replaces the cinematic model; an Elite choice replaces gallery art. */
export function selectInvitationModel(inv: Invitation, patch: Partial<Invitation>): Invitation {
  if (patch.elite) return { ...inv, ...patch, tpl: undefined, ambiance: undefined };
  if (patch.tpl || patch.theme) return { ...inv, ...patch, elite: undefined };
  return { ...inv, ...patch };
}

/** Never issue a remotely published link when persistence failed. */
export async function publishInvitationLink(save: () => Promise<boolean>, origin: string, id: string, guest: string): Promise<string | null> {
  if (!await save()) return null;
  return `${origin}/i/${id}${guest.trim() ? `?n=${encodeURIComponent(guest.trim())}` : ""}`;
}