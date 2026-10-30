import { supabaseAdmin } from "@/integrations/supabase/client.server";
export async function issueGuestLink(id: string, rsvpId: string) {
  const { data: row } = await supabaseAdmin.from("rsvps").select("name").eq("invitation_id", id).eq("id", rsvpId).maybeSingle();
  if (!row) throw new Error("Réponse introuvable.");
  const token = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  const { error } = await supabaseAdmin.from("guest_response_links").insert({ invitation_id: id, rsvp_id: rsvpId, token_hash: hash });
  if (error) throw new Error("Le lien n’a pas pu être créé.");
  return { token, name: row.name };
}