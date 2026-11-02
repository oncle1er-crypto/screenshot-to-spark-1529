import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { canAttachInvitation } from "@/lib/account-ownership";

export const saveAccountInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/), key: z.string().min(16).max(64), title: z.string().max(200), code: z.string().max(40000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.key));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const { data: row, error } = await supabaseAdmin.from("invitation_owners").select("user_id,key_hash").eq("invitation_id", data.id).maybeSingle();
    if (error) throw new Error("Enregistrement impossible.");
    if (row) {
      if (!canAttachInvitation(row.user_id, context.userId, row.key_hash, hash)) throw new Error("Invitation inaccessible.");
      const { data: updated, error: updateError } = await supabaseAdmin.from("invitation_owners").update({ user_id: context.userId, title: data.title, code: data.code }).eq("invitation_id", data.id).eq("key_hash", hash).or(`user_id.is.null,user_id.eq.${context.userId}`).select("invitation_id").maybeSingle();
      if (updateError || !updated) throw new Error("Enregistrement impossible.");
    } else {
      const { error: insertError } = await supabaseAdmin.from("invitation_owners").insert({ invitation_id: data.id, key_hash: hash, user_id: context.userId, title: data.title, code: data.code });
      if (insertError) throw new Error("Enregistrement impossible.");
    }
    return { ok: true };
  });

export const getAccount = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [p, invitations] = await Promise.all([
    context.supabase.from("profiles").select("display_name,avatar_url").eq("id", context.userId).maybeSingle(),
    context.supabase.from("invitation_owners").select("invitation_id,title,created_at,code").eq("user_id", context.userId).order("created_at", { ascending: false }),
  ]);
  if (p.error || invitations.error) throw new Error("Impossible de charger votre espace.");
  return { profile: p.data, invitations: invitations.data ?? [] };
});

export const updateProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ name: z.string().trim().max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").upsert({ id: context.userId, display_name: data.name });
    if (error) throw new Error("Le profil n’a pas pu être enregistré.");
    return { ok: true };
  });

export const attachInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/), key: z.string().min(16).max(64) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.key));
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const { data: row, error } = await supabaseAdmin.from("invitation_owners").select("user_id,key_hash").eq("invitation_id", data.id).maybeSingle();
    if (error || !row || !canAttachInvitation(row.user_id, context.userId, row.key_hash, hash)) throw new Error("Cette invitation ne peut pas être rattachée à votre compte.");
    const { data: updated, error: updateError } = await supabaseAdmin.from("invitation_owners").update({ user_id: context.userId }).eq("invitation_id", data.id).eq("key_hash", hash).or(`user_id.is.null,user_id.eq.${context.userId}`).select("invitation_id").maybeSingle();
    if (updateError || !updated) throw new Error("Le rattachement a échoué.");
    return { ok: true };
  });

export const getAccountResponses = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: owner } = await context.supabase.from("invitation_owners").select("title").eq("invitation_id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!owner) throw new Error("Invitation inaccessible.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [r, g, e] = await Promise.all([
      supabaseAdmin.from("rsvps").select("id,name,attending,guests,note,created_at,phone,max_guests,responded,group_name,welcome").eq("invitation_id", data.id).order("created_at", { ascending: false }),
      supabaseAdmin.from("guestbook").select("id,name,message,created_at,group_name").eq("invitation_id", data.id).order("created_at", { ascending: false }),
      supabaseAdmin.from("guest_events").select("id,rsvp_id,kind,detail,created_at").eq("invitation_id", data.id).order("created_at", { ascending: false }).limit(500),
    ]);
    if (r.error || g.error) throw new Error("Les réponses n’ont pas pu être chargées.");
    return { title: owner.title, rsvps: r.data ?? [], guestbook: g.data ?? [], events: e.data ?? [] };
  });

export const openAccountInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/), key: z.string().min(16).max(64) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: owner } = await context.supabase.from("invitation_owners").select("code").eq("invitation_id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!owner?.code) throw new Error("Invitation inaccessible.");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.key));
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("invitation_owners").update({ key_hash: hash }).eq("invitation_id", data.id).eq("user_id", context.userId);
    if (error) throw new Error("L’éditeur n’a pas pu être ouvert.");
    return { code: owner.code };
  });

export const createAccountGuestLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/), rsvpId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: owner } = await context.supabase.from("invitation_owners").select("code").eq("invitation_id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!owner?.code) throw new Error("Invitation inaccessible.");
    const { issueGuestLink } = await import("@/lib/guest-link.server");
    return issueGuestLink(data.id, data.rsvpId);
  });
const plannedGuest = z.object({
  id: z.string().regex(/^[a-z0-9]{4,32}$/),
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(20).regex(/^[0-9+ ]*$/),
  maxGuests: z.number().int().min(0).max(4),
  group: z.string().trim().max(40).default(""),
  welcome: z.string().trim().max(300).default(""),
});

/** Carnet d'invités du compte : ajout d'un invité avant l'envoi. */
export const addAccountGuest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => plannedGuest.parse(d))
  .handler(async ({ data, context }) => {
    const { data: owner } = await context.supabase.from("invitation_owners").select("invitation_id").eq("invitation_id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!owner) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("rsvps").insert({ invitation_id: data.id, name: data.name, phone: data.phone, max_guests: data.maxGuests, group_name: data.group, welcome: data.welcome, attending: false, guests: 0, responded: false });
    return { ok: !error };
  });

export const removeAccountGuest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/), rsvpId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: owner } = await context.supabase.from("invitation_owners").select("invitation_id").eq("invitation_id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!owner) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("guest_response_links").delete().eq("rsvp_id", data.rsvpId).eq("invitation_id", data.id);
    const { error } = await supabaseAdmin.from("rsvps").delete().eq("id", data.rsvpId).eq("invitation_id", data.id);
    return { ok: !error };
  });

/** Statut WhatsApp manuel (compte) : l'organisateur note un envoi. */
export const markAccountGuestSent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().regex(/^[a-z0-9]{4,32}$/), rsvpId: z.string().uuid(), channel: z.enum(["whatsapp", "copie", "manuel", "story", "email"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: owner } = await context.supabase.from("invitation_owners").select("invitation_id").eq("invitation_id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!owner) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("rsvps").select("id").eq("id", data.rsvpId).eq("invitation_id", data.id).maybeSingle();
    if (!row) return { ok: false };
    const { error } = await supabaseAdmin.from("guest_events").insert({ invitation_id: data.id, rsvp_id: data.rsvpId, kind: "sent", detail: data.channel });
    return { ok: !error };
  });
