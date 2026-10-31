import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Upload, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadMusic } from "@/lib/music-upload.functions";
import { MUSIC_ACCEPT, musicFileError, musicFileType } from "@/lib/music-upload";

export function MusicUpload({ id, ownerKey, connected, onConnect, onUploaded }: {
  id: string | undefined; ownerKey: string; connected: boolean; onConnect: () => void; onUploaded: (url: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useServerFn(uploadMusic);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const importFile = async (file?: File) => {
    if (!file || !id || !ownerKey || busy) return;
    const error = musicFileError(file.name, file.size);
    const type = musicFileType(file.name);
    if (error || !type) { setMessage(error ?? "Fichier non reconnu."); return; }
    setBusy(true); setMessage("Import de votre musique…");
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Lecture impossible"));
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result.split(",")[1] ?? "") : reject(new Error("Lecture impossible"));
        reader.readAsDataURL(file);
      });
      const result = await upload({ data: { id, key: ownerKey, type: type as "audio/mpeg" | "audio/ogg" | "audio/mp4" | "audio/wav", data } });
      if (!result.ok) { setMessage(result.error); return; }
      onUploaded(result.url); setMessage(`Musique importée : ${file.name}. Sauvegardez l’invitation pour actualiser le lien partagé.`);
    } catch { setMessage("Impossible d’importer cette musique. Réessayez."); }
    finally { setBusy(false); }
  };
  return <div className="space-y-2">
    <Button type="button" variant="outline" disabled={busy || !id || !ownerKey} onClick={() => connected ? input.current?.click() : onConnect()}>
      {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
      {busy ? "Import en cours…" : "Importer ma musique"}
    </Button>
    <input ref={input} type="file" accept={MUSIC_ACCEPT} aria-label="Choisir une musique" className="sr-only" disabled={busy} onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ""; }} />
    <p className="text-xs text-muted-foreground">Choisissez un fichier sur votre appareil : MP3, OGG, M4A ou WAV, 5 Mo maximum. Utilisez une musique dont vous avez les droits.</p>
    {message && <p role="status" className="break-words text-xs text-muted-foreground">{message}</p>}
  </div>;
}