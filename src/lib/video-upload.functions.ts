import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MEDIA_BUCKET, VIDEO_PREFIX, MAX_VIDEO_BYTES, isVideoHash, videoExtension } from "./video-upload";

const idSchema = z.string().trim().regex(/^[a-z0-9]{4,32}$/);
const keySchema = z.string().trim().min(16).max(64);
const hashSchema = z.string().refine(isVideoHash, "Empreinte vidéo invalide.");
const typeSchema = z.enum(["video/mp4", "video/webm"]);

async function sha256(v: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

type Db = Awaited<ReturnType<typeof admin>>;

async function ownerMatches(db: Db, id: string, key: string): Promise<boolean> {
  const hash = await sha256(key);
  const { data: row, error } = await db.from("invitation_owners").select("key_hash").eq("invitation_id", id).maybeSingle();
  if (error) return false;
  if (row) return row.key_hash === hash;
  const { error: insertError } = await db.from("invitation_owners").insert({ invitation_id: id, key_hash: hash, title: "" });
  return !insertError;
}

/**
 * Prépare un envoi direct navigateur → stockage (la vidéo ne transite pas par la fonction serveur).
 * Le chemin est dérivé de l'empreinte SHA-256 : un même fichier réutilise l'objet existant.
 */
export const createVideoUpload = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, hash: hashSchema, type: typeSchema }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    if (!(await ownerMatches(db, data.id, data.key))) return { ok: false as const, error: "Cette invitation est inaccessible." };
    const ext = videoExtension(data.type);
    const videoPath = `${VIDEO_PREFIX}/${data.hash}.${ext}`;
    const posterPath = `${VIDEO_PREFIX}/${data.hash}.jpg`;
    const [video, poster] = await Promise.all([
      db.storage.from(MEDIA_BUCKET).createSignedUploadUrl(videoPath, { upsert: true }),
      db.storage.from(MEDIA_BUCKET).createSignedUploadUrl(posterPath, { upsert: true }),
    ]);
    if (video.error || poster.error) return { ok: false as const, error: "Impossible de préparer l’envoi. Réessayez." };
    return { ok: true as const, video: { path: videoPath, token: video.data.token }, poster: { path: posterPath, token: poster.data.token } };
  });

/** Vérifie l'objet envoyé (taille, type) puis renvoie les adresses signées durables. */
export const finalizeInvitationVideo = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: idSchema, key: keySchema, hash: hashSchema, type: typeSchema }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    if (!(await ownerMatches(db, data.id, data.key))) return { ok: false as const, error: "Cette invitation est inaccessible." };
    const ext = videoExtension(data.type);
    const videoPath = `${VIDEO_PREFIX}/${data.hash}.${ext}`;
    const posterPath = `${VIDEO_PREFIX}/${data.hash}.jpg`;
    const bucket = db.storage.from(MEDIA_BUCKET);
    const { data: entries, error: listError } = await bucket.list(VIDEO_PREFIX, { search: data.hash, limit: 20 });
    if (listError) return { ok: false as const, error: "Impossible de vérifier la vidéo envoyée." };
    const videoEntry = entries?.find((e) => e.name === `${data.hash}.${ext}`);
    const posterEntry = entries?.find((e) => e.name === `${data.hash}.jpg`);
    if (!videoEntry) return { ok: false as const, error: "L’envoi vidéo est incomplet. Réessayez." };
    const size = Number((videoEntry.metadata as { size?: unknown } | null)?.size ?? 0);
    const mime = String((videoEntry.metadata as { mimetype?: unknown } | null)?.mimetype ?? "");
    if ((size && size > MAX_VIDEO_BYTES) || (mime && mime !== data.type)) {
      await bucket.remove([videoPath]);
      return { ok: false as const, error: "Vidéo refusée : format ou taille non conforme." };
    }
    const signed = await bucket.createSignedUrl(videoPath, 60 * 60 * 24 * 365 * 5);
    if (signed.error || !signed.data) return { ok: false as const, error: "Impossible de préparer la diffusion." };
    const poster = posterEntry ? await bucket.createSignedUrl(posterPath, 60 * 60 * 24 * 365 * 5) : null;
    return { ok: true as const, url: signed.data.signedUrl, ...(poster && !poster.error && poster.data ? { poster: poster.data.signedUrl } : {}) };
  });
