import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const idSchema = z.string().trim().regex(/^[a-z0-9]{4,32}$/);
const keySchema = z.string().trim().min(16).max(64);

async function sha256(v: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

/** Enregistre (une seule fois) la clé secrète des mariés pour une invitation. */
export const registerOwner = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, title: z.string().max(200), code: z.string().max(40000).optional() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: row } = await db.from("invitation_owners").select("key_hash").eq("invitation_id", data.id).maybeSingle();
    const hash = await sha256(data.key);
    if (row) {
      if (row.key_hash !== hash) return { ok: false };
      await db.from("invitation_owners").update({ title: data.title, ...(data.code ? { code: data.code } : {}) }).eq("invitation_id", data.id);
      return { ok: true };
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
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("rsvps").insert({
      invitation_id: data.id, name: data.name, attending: data.attending,
      guests: data.attending ? data.guests : 0, note: data.note,
    });
    if (error) { console.error(error); return { ok: false }; }
    return { ok: true };
  });

export const signGuestbook = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ id: idSchema, name: z.string().trim().min(1).max(100), message: z.string().trim().min(1).max(500) }).parse(d),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("guestbook").insert({ invitation_id: data.id, name: data.name, message: data.message });
    if (error) { console.error(error); return { ok: false }; }
    return { ok: true };
  });

/** Messages du livre d'or : publics pour les invités de cette invitation. */
export const listGuestbook = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ id: idSchema }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: rows } = await db.from("guestbook").select("id,name,message,created_at")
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
    const [r, g] = await Promise.all([
      db.from("rsvps").select("id,name,attending,guests,note,created_at").eq("invitation_id", data.id).order("created_at", { ascending: false }),
      db.from("guestbook").select("id,name,message,created_at").eq("invitation_id", data.id).order("created_at", { ascending: false }),
    ]);
    return { ok: true as const, title: owner.title, rsvps: r.data ?? [], guestbook: g.data ?? [] };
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
