import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { guestLinkValid } from "@/lib/guest-link";
import { DEMO_INVITATION_ID, invitationDeadlineFromCode, isRsvpClosed, normalizeGuestName } from "@/lib/rsvp";

const idSchema = z.string().trim().regex(/^[a-z0-9]{4,32}$/);
const keySchema = z.string().trim().min(16).max(64);

async function sha256(v: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

type Db = Awaited<ReturnType<typeof admin>>;
/** Chronologie invité : enregistre un évènement (envoi, ouverture, réponse, livre d'or). */
async function logGuestEvent(db: Db, invitationId: string, rsvpId: string | null, kind: "sent" | "opened" | "responded" | "guestbook", detail = "") {
  const { error } = await db.from("guest_events").insert({ invitation_id: invitationId, rsvp_id: rsvpId, kind, detail });
  if (error) console.error("guest_events", error);
}

/** Enregistre (une seule fois) la clé secrète des mariés pour une invitation. */
export const registerOwner = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, title: z.string().max(200), code: z.string().max(40000).optional() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: row, error: readError } = await db.from("invitation_owners").select("key_hash").eq("invitation_id", data.id).maybeSingle();
    if (readError) return { ok: false };
    const hash = await sha256(data.key);
    if (row) {
      if (row.key_hash !== hash) return { ok: false };
      const { data: updated, error } = await db.from("invitation_owners").update({ title: data.title, ...(data.code ? { code: data.code } : {}) }).eq("invitation_id", data.id).eq("key_hash", hash).select("invitation_id").maybeSingle();
      return { ok: !error && Boolean(updated) };
    }
    const { error } = await db.from("invitation_owners").insert({ invitation_id: data.id, key_hash: hash, title: data.title, code: data.code ?? null });
    return { ok: !error };
  });

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: idSchema,
      name: z.string().trim().min(1).max(100),
      attending: z.boolean(),
      guests: z.number().int().min(0).max(4),
      note: z.string().trim().max(500),
      token: z.string().regex(/^[a-f0-9]{64}$/).optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.id === DEMO_INVITATION_ID) return { ok: false as const, reason: "demo" as const };
    const db = await admin();
    const { data: owner } = await db.from("invitation_owners").select("code").eq("invitation_id", data.id).maybeSingle();
    if (isRsvpClosed(invitationDeadlineFromCode(owner?.code))) return { ok: false as const, reason: "closed" as const };
    if (data.token) {
      const { data: link } = await db.from("guest_response_links").select("rsvp_id,expires_at").eq("invitation_id", data.id).eq("token_hash", await sha256(data.token)).maybeSingle();
      if (!link || !guestLinkValid(link.expires_at)) return { ok: false as const, reason: "expired" as const };
      const { data: cur } = await db.from("rsvps").select("max_guests").eq("invitation_id", data.id).eq("id", link.rsvp_id).maybeSingle();
      const cap = cur?.max_guests ?? 4;
      const { error } = await db.from("rsvps").update({ name: data.name, attending: data.attending, guests: data.attending ? Math.min(data.guests, cap) : 0, note: data.note, responded: true }).eq("invitation_id", data.id).eq("id", link.rsvp_id);
      if (error) { console.error(error); return { ok: false as const, reason: "error" as const }; }
      await logGuestEvent(db, data.id, link.rsvp_id, "responded", data.attending ? "yes" : "no");
      return { ok: true as const };
    }
    // Sans lien personnel, une même personne met à jour sa réponse au lieu de créer un doublon.
    const { data: rows, error: readError } = await db.from("rsvps").select("id,name,max_guests").eq("invitation_id", data.id);
    if (readError) { console.error(readError); return { ok: false as const, reason: "error" as const }; }
    const existing = (rows ?? []).find((r) => normalizeGuestName(r.name) === normalizeGuestName(data.name));
    if (existing) {
      const cap = Math.max(0, Math.min(4, existing.max_guests ?? 4));
      const { error } = await db.from("rsvps").update({
        name: data.name, attending: data.attending,
        guests: data.attending ? Math.min(data.guests, cap) : 0,
        note: data.note, responded: true,
      }).eq("invitation_id", data.id).eq("id", existing.id);
      if (error) { console.error(error); return { ok: false as const, reason: "error" as const }; }
      await logGuestEvent(db, data.id, existing.id, "responded", data.attending ? "yes" : "no");
      return { ok: true as const, repeat: true as const };
    }
    const { data: row, error } = await db.from("rsvps").insert({
      invitation_id: data.id, name: data.name, attending: data.attending,
      guests: data.attending ? data.guests : 0, note: data.note, responded: true,
    }).select("id").single();
    if (error) { console.error(error); return { ok: false as const, reason: "error" as const }; }
    await logGuestEvent(db, data.id, row.id, "responded", data.attending ? "yes" : "no");
    return { ok: true as const };
  });

export const signGuestbook = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ id: idSchema, name: z.string().trim().min(1).max(100), message: z.string().trim().min(1).max(500), token: z.string().regex(/^[a-f0-9]{64}$/).optional(), asGroup: z.boolean().optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.id === DEMO_INVITATION_ID) return { ok: false as const, reason: "demo" as const };
    const db = await admin();
    let group = ""; let rsvpId: string | null = null;
    if (data.token) {
      const { data: link } = await db.from("guest_response_links").select("rsvp_id,expires_at").eq("invitation_id", data.id).eq("token_hash", await sha256(data.token)).maybeSingle();
      if (link && guestLinkValid(link.expires_at)) {
        rsvpId = link.rsvp_id;
        if (data.asGroup) {
          const { data: row } = await db.from("rsvps").select("group_name").eq("id", link.rsvp_id).eq("invitation_id", data.id).maybeSingle();
          group = row?.group_name ?? "";
        }
      }
    }
    const { error } = await db.from("guestbook").insert({ invitation_id: data.id, name: data.name, message: data.message, group_name: group });
    if (error) { console.error(error); return { ok: false as const, reason: "error" as const }; }
    await logGuestEvent(db, data.id, rsvpId, "guestbook", data.name);
    return { ok: true as const };
  });

/** Messages du livre d'or : publics pour les invités de cette invitation. */
export const listGuestbook = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ id: idSchema }).parse(d))
  .handler(async ({ data }) => {
    if (data.id === DEMO_INVITATION_ID) return [];
    const db = await admin();
    const { data: rows } = await db.from("guestbook").select("id,name,message,created_at,group_name")
      .eq("invitation_id", data.id).order("created_at", { ascending: false }).limit(100);
    return rows ?? [];
  });

/** Tableau des réponses : réservé à qui détient la clé secrète des mariés. */
export const listResponses = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: owner } = await db.from("invitation_owners").select("key_hash,title").eq("invitation_id", data.id).maybeSingle();
    if (!owner || owner.key_hash !== (await sha256(data.key))) return { ok: false as const };
    const [r, g, e] = await Promise.all([
      db.from("rsvps").select("id,name,attending,guests,note,created_at,phone,max_guests,responded,group_name,welcome").eq("invitation_id", data.id).order("created_at", { ascending: false }),
      db.from("guestbook").select("id,name,message,created_at,group_name").eq("invitation_id", data.id).order("created_at", { ascending: false }),
      db.from("guest_events").select("id,rsvp_id,kind,detail,created_at").eq("invitation_id", data.id).order("created_at", { ascending: false }).limit(500),
    ]);
    return { ok: true as const, title: owner.title, rsvps: r.data ?? [], guestbook: g.data ?? [], events: e.data ?? [] };
  });

/** Téléverse une photo des mariés (clé propriétaire requise) et renvoie une adresse durable. */
export const uploadPhoto = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: idSchema, key: keySchema,
      type: z.enum(["image/jpeg", "image/png", "image/webp"]),
      data: z.string().min(10).max(7_000_000),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const hash = await sha256(data.key);
    const { data: row } = await db.from("invitation_owners").select("key_hash").eq("invitation_id", data.id).maybeSingle();
    if (row && row.key_hash !== hash) return { ok: false as const, error: "Clé invalide" };
    if (!row) await db.from("invitation_owners").insert({ invitation_id: data.id, key_hash: hash, title: "" });
    const bytes = Uint8Array.from(atob(data.data), (c) => c.charCodeAt(0));
    if (bytes.length > 5 * 1024 * 1024) return { ok: false as const, error: "Photo trop lourde (5 Mo max)" };
    const ext = data.type.split("/")[1];
    const path = `${data.id}/${crypto.randomUUID()}.${ext}`;
    const up = await db.storage.from("invitation-photos").upload(path, bytes, { contentType: data.type });
    if (up.error) { console.error(up.error); return { ok: false as const, error: "Échec de l'envoi" }; }
    const s = await db.storage.from("invitation-photos").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
    if (s.error || !s.data) return { ok: false as const, error: "Échec de l'envoi" };
    return { ok: true as const, url: s.data.signedUrl };
  });

/** Lien court /i/<id> : renvoie le contenu de l'invitation publiée (public, comme le lien partagé). */
export const getInvitationCode = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ id: idSchema }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: row } = await db.from("invitation_owners").select("code").eq("invitation_id", data.id).maybeSingle();
    return { code: row?.code ?? null };
  });

export const createOwnerGuestLink = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, rsvpId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: owner } = await db.from("invitation_owners").select("key_hash,code").eq("invitation_id", data.id).maybeSingle();
    if (!owner?.code || owner.key_hash !== await sha256(data.key)) throw new Error("Invitation inaccessible.");
    const { issueGuestLink } = await import("@/lib/guest-link.server");
    return issueGuestLink(data.id, data.rsvpId);
  });

export const getGuestResponse = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, token: z.string().regex(/^[a-f0-9]{64}$/) }).parse(d))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const db = await admin();
    const { data: link } = await db.from("guest_response_links").select("rsvp_id,expires_at").eq("invitation_id", data.id).eq("token_hash", await sha256(data.token)).maybeSingle();
    if (!link || !guestLinkValid(link.expires_at)) return null;
    const { data: response } = await db.from("rsvps").select("name,attending,guests,note,max_guests,responded,group_name,welcome").eq("id", link.rsvp_id).eq("invitation_id", data.id).maybeSingle();
    if (response) {
      const since = new Date(Date.now() - 30 * 60_000).toISOString();
      const { count } = await db.from("guest_events").select("id", { count: "exact", head: true }).eq("rsvp_id", link.rsvp_id).eq("kind", "opened").gte("created_at", since);
      if (!count) await logGuestEvent(db, data.id, link.rsvp_id, "opened");
    }
    return response;
  });

async function ownerOk(db: Awaited<ReturnType<typeof admin>>, id: string, key: string) {
  const { data: owner } = await db.from("invitation_owners").select("key_hash").eq("invitation_id", id).maybeSingle();
  return Boolean(owner && owner.key_hash === (await sha256(key)));
}

/** Carnet d'invités : ajoute un invité avant l'envoi (en attente de réponse). */
export const addPlannedGuest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    id: idSchema, key: keySchema,
    name: z.string().trim().min(1).max(100),
    phone: z.string().trim().max(20).regex(/^[0-9+ ]*$/),
    maxGuests: z.number().int().min(0).max(4),
    group: z.string().trim().max(40).default(""),
    welcome: z.string().trim().max(300).default(""),
  }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    if (!(await ownerOk(db, data.id, data.key))) return { ok: false as const };
    const { error } = await db.from("rsvps").insert({ invitation_id: data.id, name: data.name, phone: data.phone, max_guests: data.maxGuests, group_name: data.group, welcome: data.welcome, attending: false, guests: 0, responded: false });
    return { ok: !error };
  });

export const removePlannedGuest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, rsvpId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    if (!(await ownerOk(db, data.id, data.key))) return { ok: false };
    await db.from("guest_response_links").delete().eq("rsvp_id", data.rsvpId).eq("invitation_id", data.id);
    const { error } = await db.from("rsvps").delete().eq("id", data.rsvpId).eq("invitation_id", data.id);
    return { ok: !error };
  });

/** Statut WhatsApp manuel : l'organisateur note qu'il a envoyé l'invitation. */
export const markOwnerGuestSent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, rsvpId: z.string().uuid(), channel: z.enum(["whatsapp", "copie", "manuel", "story", "email"]) }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    if (!(await ownerOk(db, data.id, data.key))) return { ok: false };
    const { data: row } = await db.from("rsvps").select("id").eq("id", data.rsvpId).eq("invitation_id", data.id).maybeSingle();
    if (!row) return { ok: false };
    await logGuestEvent(db, data.id, data.rsvpId, "sent", data.channel);
    return { ok: true };
  });

/** Couverture IA : décor seul (sans texte ni personne), stocké avec les photos de l'invitation. */
export const generateCover = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: idSchema, key: keySchema,
      eventType: z.string().trim().min(1).max(60),
      mood: z.string().trim().min(1).max(200),
      theme: z.string().trim().max(40),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false as const, error: "Le générateur de couverture n'est pas configuré." };
    const db = await admin();
    const hash = await sha256(data.key);
    const { data: row } = await db.from("invitation_owners").select("key_hash").eq("invitation_id", data.id).maybeSingle();
    if (row && row.key_hash !== hash) return { ok: false as const, error: "Clé invalide" };
    if (!row) await db.from("invitation_owners").insert({ invitation_id: data.id, key_hash: hash, title: "" });

    const listed = await db.storage.from("invitation-photos").list(data.id, { limit: 100, search: "cover-" });
    const used = (listed.data ?? []).filter((f) => f.name.startsWith("cover-")).length;
    if (used >= MAX_COVERS) return { ok: false as const, error: `Vous avez utilisé vos ${MAX_COVERS} décors IA pour cette invitation.`, remaining: 0 };
    const prompt = `Vertical decorative background artwork for a premium ${data.eventType} invitation in Côte d'Ivoire. Mood: ${data.mood}. Style inspired by the "${data.theme}" stationery theme. Elegant textures, florals or ornaments framing the edges, soft cinematic light, calm uncluttered empty area in the center and lower third for overlaid text. Absolutely no text, no letters, no numbers, no logos, no people, no faces.`;
    const res = await fetch("https://ai.gateway.lovable.dev/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({ model: "openai/gpt-image-2.5-sunburst", prompt, size: "1024x1536", quality: "medium", output_format: "webp", stream: true, partial_images: 1 }),
    });
    if (!res.ok || !res.body) {
      console.error("cover", res.status, await res.text().catch(() => ""));
      if (res.status === 429) return { ok: false as const, error: "Trop de demandes, réessayez dans un instant." };
      if (res.status === 402) return { ok: false as const, error: "Crédits IA épuisés pour le moment." };
      return { ok: false as const, error: "Le générateur est momentanément indisponible." };
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", b64 = "", failed = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const frame = buf.slice(0, i); buf = buf.slice(i + 2);
        const line = frame.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
        if (!line || line === "[DONE]") continue;
        try {
          const ev = JSON.parse(line) as { type?: string; b64_json?: string; error?: { message?: string } };
          if (ev.type === "error" || ev.error) failed = ev.error?.message ?? "erreur";
          if (ev.b64_json) b64 = ev.b64_json;
        } catch { /* partial frame */ }
      }
    }
    if (!b64) { console.error("cover: no image", failed); return { ok: false as const, error: "Aucune image reçue, réessayez." }; }
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const path = `${data.id}/cover-${crypto.randomUUID()}.webp`;
    const up = await db.storage.from("invitation-photos").upload(path, bytes, { contentType: "image/webp" });
    if (up.error) { console.error(up.error); return { ok: false as const, error: "Échec de l'enregistrement" }; }
    const s = await db.storage.from("invitation-photos").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
    if (s.error || !s.data) return { ok: false as const, error: "Échec de l'enregistrement" };
    return { ok: true as const, url: s.data.signedUrl, remaining: MAX_COVERS - used - 1 };
  });

const MAX_COVERS = 5;
