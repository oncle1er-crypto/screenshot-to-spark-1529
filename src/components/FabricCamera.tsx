import { useEffect, useRef, useState } from "react";
import { dominantColors } from "@/lib/fabric";

/** Scanner en direct : la caméra analyse le pagne en continu ; « Capturer » fige couleurs + motif. */
export function FabricCamera({ onCapture, onClose }: {
  onCapture: (colors: string[], jpegBase64: string) => void; onClose: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer = 0;
    const small = document.createElement("canvas"); small.width = 48; small.height = 48;
    const ctx = small.getContext("2d", { willReadFrequently: true })!;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then((s) => {
        stream = s;
        if (video.current) { video.current.srcObject = s; void video.current.play(); }
        timer = window.setInterval(() => {
          const v = video.current;
          if (!v || !v.videoWidth) return;
          // Analyse le carré central (zone de visée).
          const side = Math.min(v.videoWidth, v.videoHeight) * 0.7;
          ctx.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, 48, 48);
          setLive(dominantColors(ctx.getImageData(0, 0, 48, 48).data, 3));
        }, 400);
      })
      .catch(() => setError("Caméra indisponible : autorisez l'accès à la caméra ou importez une photo."));
    return () => { window.clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  const capture = () => {
    const v = video.current;
    if (!v || !v.videoWidth || live.length < 2) return;
    const side = Math.min(v.videoWidth, v.videoHeight) * 0.7;
    const c = document.createElement("canvas"); c.width = c.height = Math.min(900, Math.round(side));
    c.getContext("2d")!.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, c.width, c.height);
    onCapture(live, c.toDataURL("image/jpeg", 0.82).split(",")[1]!);
  };

  return (
    <div className="space-y-3 rounded-md border p-3">
      {error ? <p className="text-xs" role="alert">{error}</p> : (
        <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-md bg-muted">
          <video ref={video} playsInline muted className="h-full w-full object-cover" aria-label="Vue de la caméra" />
          <div className="pointer-events-none absolute inset-[15%] rounded-md border-2 border-dashed border-background" aria-hidden />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2" aria-live="polite">
        <span className="text-xs text-muted-foreground">Détecté :</span>
        {live.map((c, i) => <span key={i} className="h-7 w-7 rounded-full border" style={{ background: c }} title={c} />)}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={capture} disabled={live.length < 2} className="rounded-md bg-primary px-4 py-2.5 text-sm text-primary-foreground disabled:opacity-50">Capturer ce pagne</button>
        <button type="button" onClick={onClose} className="rounded-md border px-4 py-2.5 text-sm">Fermer</button>
      </div>
    </div>
  );
}
