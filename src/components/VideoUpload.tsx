import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Upload, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createVideoUpload, finalizeInvitationVideo } from "@/lib/video-upload.functions";
import {
  MEDIA_BUCKET, VIDEO_ACCEPT, posterSeekTime, videoDurationError, videoExtension,
  videoFileError, videoFileType, type InvitationVideo, type VideoType,
} from "@/lib/video-upload";
import { supabase } from "@/integrations/supabase/client";

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Lit la durée et prélève une affiche JPEG (aucune donnée ne quitte l'appareil à ce stade). */
async function inspectVideo(file: File): Promise<{ duration: number; poster: Blob | null }> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Lecture impossible"));
    });
    const duration = video.duration;
    await new Promise<void>((resolve, reject) => {
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error("Lecture impossible"));
      video.currentTime = posterSeekTime(duration);
    });
    const scale = Math.min(1, 1080 / Math.max(video.videoWidth, video.videoHeight, 1));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const poster = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return { duration, poster };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function VideoUpload({ id, ownerKey, value, onChange }: {
  id: string | undefined;
  ownerKey: string;
  value: InvitationVideo | undefined;
  onChange: (video: InvitationVideo | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const prepare = useServerFn(createVideoUpload);
  const finalize = useServerFn(finalizeInvitationVideo);
  const [rights, setRights] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => setMessage(""), [value?.url]);

  const importVideo = async (file?: File) => {
    if (!file || !id || !ownerKey || busy) return;
    if (!rights) { setMessage("Cochez d’abord la déclaration de droits."); return; }
    const error = videoFileError(file.name, file.size);
    const type: VideoType | null = videoFileType(file.name);
    if (error || !type) { setMessage(error ?? "Vidéo non reconnue."); return; }
    setBusy(true);
    try {
      setMessage("Analyse de la vidéo…");
      const { duration, poster } = await inspectVideo(file);
      const durationError = videoDurationError(duration);
      if (durationError) { setMessage(durationError); return; }
      setMessage("Calcul de l’empreinte…");
      const hash = await sha256Hex(file);
      const ticket = await prepare({ data: { id, key: ownerKey, hash, type } });
      if (!ticket.ok) { setMessage(ticket.error); return; }
      setMessage("Envoi de la vidéo…");
      const storage = supabase.storage.from(MEDIA_BUCKET);
      const up = await storage.uploadToSignedUrl(ticket.video.path, ticket.video.token, file, { contentType: type });
      if (up.error) { setMessage("L’envoi a échoué. Vérifiez votre connexion."); return; }
      if (poster) {
        const upPoster = await storage.uploadToSignedUrl(ticket.poster.path, ticket.poster.token, poster, { contentType: "image/jpeg" });
        if (upPoster.error) { /* affiche facultative : la vidéo reste utilisable */ }
      }
      setMessage("Finalisation…");
      const done = await finalize({ data: { id, key: ownerKey, hash, type } });
      if (!done.ok) { setMessage(done.error); return; }
      onChange({ url: done.url, ...(done.poster ? { poster: done.poster } : {}), duration: Math.round(duration * 10) / 10 });
      setMessage(`Vidéo prête (${videoExtension(type).toUpperCase()}, ${Math.round(duration)} s). Sauvegardez l’invitation pour actualiser le lien partagé.`);
    } catch {
      setMessage("Impossible d’importer cette vidéo. Essayez un MP4 plus court ou mieux compressé.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {value ? (
        <div className="flex items-start gap-3 rounded-xl border bg-card p-3">
          <video src={value.url} poster={value.poster} muted loop autoPlay playsInline className="h-28 w-20 rounded-md bg-black object-cover" aria-label="Aperçu de votre vidéo" />
          <div className="min-w-0 flex-1 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Décor animé actif</p>
            <p className="mt-1">{value.duration ? `${Math.round(value.duration)} s · ` : ""}en boucle derrière toute l’invitation.</p>
            <Button type="button" variant="outline" size="sm" className="mt-2 rounded-full" onClick={() => onChange(null)}>
              <VideoOff className="size-4" /> Retirer
            </Button>
          </div>
        </div>
      ) : null}
      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" className="mt-0.5" checked={rights} onChange={(e) => setRights(e.target.checked)} />
        <span>Je certifie détenir les droits d’utilisation de cette vidéo et j’accepte qu’elle soit retirée sur signalement.</span>
      </label>
      <Button type="button" variant="outline" disabled={busy || !rights || !id || !ownerKey} onClick={() => input.current?.click()}>
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
        {busy ? "Import en cours…" : "Importer une vidéo"}
      </Button>
      <input ref={input} type="file" accept={VIDEO_ACCEPT} aria-label="Choisir une vidéo" className="sr-only" disabled={busy}
        onChange={(e) => { void importVideo(e.target.files?.[0]); e.target.value = ""; }} />
      <p className="text-xs text-muted-foreground">MP4 ou WebM · 60 secondes maximum · 15 Mo maximum. La vidéo boucle derrière vos textes, le RSVP et le livre d’or.</p>
      {message && <p role="status" className="break-words text-xs text-muted-foreground">{message}</p>}
    </div>
  );
}
