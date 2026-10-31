import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { isAudioPayload, MAX_MUSIC_BYTES } from "./music-upload";

export const uploadMusic = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().regex(/^[a-z0-9]{4,32}$/), key: z.string().min(16).max(64),
    type: z.enum(["audio/mpeg", "audio/ogg", "audio/mp4", "audio/wav"]),
    data: z.string().min(10).max(7_000_000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const bytes = Uint8Array.from(atob(data.data), (c) => c.charCodeAt(0));
    if (bytes.length > MAX_MUSIC_BYTES || !isAudioPayload(bytes, data.type)) return { ok: false as const, error: "Fichier audio invalide ou supérieur à 5 Mo." };
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.key));
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await db.from("invitation_owners").select("key_hash,user_id").eq("invitation_id", data.id).maybeSingle();
    if (error || (row && (row.key_hash !== hash || (row.user_id && row.user_id !== context.userId)))) return { ok: false as const, error: "Cette invitation est inaccessible." };
    if (!row) {
      const { error: insertError } = await db.from("invitation_owners").insert({ invitation_id: data.id, key_hash: hash, user_id: context.userId, title: "" });
      if (insertError) return { ok: false as const, error: "Impossible de préparer l’import. Réessayez." };
    }
    const ext = { "audio/mpeg": "mp3", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/wav": "wav" }[data.type];
    const path = `${data.id}/music-${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await db.storage.from("invitation-photos").upload(path, bytes, { contentType: data.type });
    if (uploadError) return { ok: false as const, error: "L’import a échoué. Réessayez avec un fichier MP3." };
    const { data: signed, error: signError } = await db.storage.from("invitation-photos").createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
    if (signError || !signed) return { ok: false as const, error: "Impossible de préparer la musique. Réessayez." };
    return { ok: true as const, url: signed.signedUrl };
  });