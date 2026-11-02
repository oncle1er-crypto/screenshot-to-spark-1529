import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { DEMO, decodeInvitation } from "@/lib/invitation";
import { VIDEO_FPS, VIDEO_H, VIDEO_W, buildScenes, fileName, pickMimeType, totalDuration } from "@/lib/video-story";
import { drawFrame, loadAssets, type Assets } from "@/lib/video-render";

export const Route = createFileRoute("/video")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { d?: string | undefined } => ({
    d: typeof s["d"] === "string" ? s["d"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Vidéo Stories & Reels — ECF Invitations IA" },
      { name: "description", content: "Transformez votre invitation en vidéo verticale Full HD, prête pour WhatsApp, Instagram et TikTok." },
      { property: "og:title", content: "Votre invitation en vidéo Stories & Reels" },
      { property: "og:description", content: "Même musique, mêmes photos, mêmes mots — en une vidéo, en un clic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VideoPage,
});

type State = { kind: "idle" } | { kind: "loading" } | { kind: "recording"; pct: number } | { kind: "done"; url: string; name: string; size: number } | { kind: "error"; msg: string };

function VideoPage() {
  const { d } = Route.useSearch();
  const inv = useMemo(() => (d && decodeInvitation(d)) || DEMO, [d]);
  const scenes = useMemo(() => buildScenes(inv), [inv]);
  const total = totalDuration(scenes);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const assets = useRef<Assets | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const stop = useRef(false);

  // Aperçu animé en boucle
  useEffect(() => {
    let raf = 0, alive = true;
    const start = performance.now();
    void loadAssets(inv, scenes).then((a) => {
      if (!alive) return;
      assets.current = a;
      const loop = () => {
        const ctx = canvas.current?.getContext("2d");
        if (ctx && (window as unknown as { __recording?: boolean }).__recording !== true)
          drawFrame(ctx, inv, scenes, a, ((performance.now() - start) / 1000) % total);
        raf = requestAnimationFrame(loop);
      };
      loop();
    });
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [inv, scenes, total]);

  async function record() {
    const c = canvas.current;
    if (!c || typeof MediaRecorder === "undefined" || !c.captureStream) {
      setState({ kind: "error", msg: "Votre navigateur ne permet pas de créer la vidéo. Essayez Chrome, Edge ou Safari récent." });
      return;
    }
    const mime = pickMimeType((t) => MediaRecorder.isTypeSupported(t));
    if (!mime) { setState({ kind: "error", msg: "Aucun format vidéo disponible sur ce navigateur." }); return; }
    setState({ kind: "loading" });
    const a = assets.current ?? (await loadAssets(inv, scenes));
    const ctx = c.getContext("2d")!;
    const stream = c.captureStream(VIDEO_FPS);

    let audio: HTMLAudioElement | null = null, actx: AudioContext | null = null;
    const url = inv.music?.enabled && inv.music.url && !/youtu/.test(inv.music.url) ? inv.music.url : "";
    if (url) {
      try {
        audio = new Audio(); audio.crossOrigin = "anonymous"; audio.src = url; audio.volume = 1;
        actx = new AudioContext();
        const src = actx.createMediaElementSource(audio);
        const gain = actx.createGain(); gain.gain.value = Math.max(0.5, (inv.music?.volume ?? 0.25) * 2.5);
        const dest = actx.createMediaStreamDestination();
        src.connect(gain).connect(dest);
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
        await audio.play();
      } catch { audio = null; }
    }

    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const finished = new Promise<void>((r) => (rec.onstop = () => r()));
    (window as unknown as { __recording?: boolean }).__recording = true;
    stop.current = false;
    rec.start(500);
    const start = performance.now();
    await new Promise<void>((resolve) => {
      const tick = () => {
        const t = (performance.now() - start) / 1000;
        if (t >= total || stop.current) return resolve();
        drawFrame(ctx, inv, scenes, a, t);
        setState({ kind: "recording", pct: Math.round((t / total) * 100) });
        requestAnimationFrame(tick);
      };
      tick();
    });
    rec.stop();
    await finished;
    audio?.pause(); void actx?.close();
    stream.getTracks().forEach((t) => t.stop());
    (window as unknown as { __recording?: boolean }).__recording = false;
    if (stop.current) { setState({ kind: "idle" }); return; }
    const blob = new Blob(chunks, { type: mime.split(";")[0] ?? mime });
    setState({ kind: "done", url: URL.createObjectURL(blob), name: fileName(inv, mime), size: blob.size });
  }

  const busy = state.kind === "loading" || state.kind === "recording";

  return (
    <main className="min-h-screen bg-background px-5 py-10">
      <div className="mx-auto grid max-w-5xl items-start gap-10 md:grid-cols-[1fr_auto]">
        <div className="space-y-5">
          <Link to="/creer" className="text-sm underline">← Retour à l'éditeur</Link>
          <h1 className="font-display text-4xl">Votre invitation en <span className="font-script text-primary">Stories et Reels</span></h1>
          <p className="text-muted-foreground">Vidéo verticale Full HD ({VIDEO_W}×{VIDEO_H}), environ {Math.round(total)} secondes, avec la musique, les photos et les textes de « {inv.title} ».</p>
          <p className="text-sm text-muted-foreground">La création se fait en temps réel : gardez cet onglet ouvert et visible jusqu'à la fin.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void record()} disabled={busy}
              className="rounded-full bg-primary px-7 py-3.5 text-primary-foreground shadow-lg disabled:opacity-60">
              {state.kind === "recording" ? `Création… ${state.pct} %` : state.kind === "loading" ? "Préparation…" : "Créer la vidéo"}
            </button>
            {busy && <button type="button" onClick={() => (stop.current = true)} className="rounded-full border px-5 py-3 text-sm">Annuler</button>}
            {state.kind === "done" && (
              <a href={state.url} download={state.name} className="rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary">
                Télécharger ({(state.size / 1024 / 1024).toFixed(1)} Mo)
              </a>
            )}
          </div>
          {state.kind === "recording" && (
            <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={state.pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-primary transition-all" style={{ width: `${state.pct}%` }} />
            </div>
          )}
          {state.kind === "done" && <p role="status" className="text-sm">Vidéo prête : <b>{state.name}</b>. Sur téléphone, ouvrez le fichier puis « Enregistrer » pour la publier en story.</p>}
          {state.kind === "error" && <p role="alert" className="text-sm text-destructive">{state.msg}</p>}
        </div>
        <div className="mx-auto">
          <div className="rounded-[2.5rem] border-[10px] border-foreground/90 bg-foreground shadow-2xl">
            <canvas ref={canvas} width={VIDEO_W} height={VIDEO_H} aria-label="Aperçu de la vidéo" className="block h-[560px] w-[315px] rounded-[1.8rem]" />
          </div>
          {state.kind === "done" && <video src={state.url} controls playsInline className="mt-4 w-[315px] rounded-xl" aria-label="Vidéo créée" />}
        </div>
      </div>
    </main>
  );
}
