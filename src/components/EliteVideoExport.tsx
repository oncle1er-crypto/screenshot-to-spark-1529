import { useEffect, useRef, useState } from "react";
import { Download, Film, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Invitation } from "@/lib/invitation";
import { fileName } from "@/lib/video-story";

export function EliteVideoExport({ inv }: { inv: Invitation }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const controller = useRef<AbortController | null>(null);
  const objectUrl = useRef("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ url: string; name: string } | null>(null);
  useEffect(() => { setResult(null); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); objectUrl.current = ""; }, [inv]);
  useEffect(() => () => { controller.current?.abort(); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);
  async function create() {
    if (!canvas.current) return;
    const abort = new AbortController(); controller.current = abort; setError(""); setProgress(0); setResult(null);
    try {
      const { exportEliteVideo } = await import("@/lib/elite-video");
      const blob = await exportEliteVideo(inv, canvas.current, setProgress, abort.signal);
      if (abort.signal.aborted) return;
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(blob);
      setResult({ url: objectUrl.current, name: fileName(inv, "video/mp4").replace("-story", "-ouverture-elite") });
    } catch (e) { if (!abort.signal.aborted) setError(e instanceof Error ? e.message : "La vidéo n’a pas pu être créée."); }
    finally { setProgress(null); controller.current = null; }
  }
  return (
    <div className="mt-5 border-t pt-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void create()} disabled={progress !== null} className="h-auto whitespace-normal py-3"><Film />{progress !== null ? `Création… ${progress} %` : "Créer l’ouverture Élite en MP4 (WhatsApp)"}</Button>
        {progress !== null && <Button variant="outline" onClick={() => controller.current?.abort()}><X />Annuler</Button>}
        {result && <Button variant="outline" asChild><a href={result.url} download={result.name}><Download />Télécharger le MP4</a></Button>}
      </div>
      <canvas ref={canvas} className={progress !== null ? "mt-4 aspect-[9/16] w-48 rounded-md" : "hidden"} aria-label="Création de l’ouverture Élite" />
      {result && <><video src={result.url} controls playsInline className="mt-4 aspect-[9/16] w-full max-w-[280px] rounded-md" aria-label="Ouverture Élite créée" /><p role="status" className="mt-2 text-xs text-muted-foreground">MP4 vertical · 720 × 1280 · 16 secondes{inv.music?.enabled ? " · musique incluse" : " · sans musique"}</p></>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </div>
  );
}