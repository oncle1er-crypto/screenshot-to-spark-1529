import core from "@/assets/video-codec/ffmpeg-core.js.asset.json";
import wasm from "@/assets/video-codec/ffmpeg-core.wasm.asset.json";
import type { Invitation } from "@/lib/invitation";
import { ELITE_VIDEO_DURATION, ELITE_VIDEO_FPS } from "@/lib/elite-video";

/** Small, local browser-only conversion; loaded only when hardware H.264 is unavailable. */
export async function recordEliteFallback(canvas: HTMLCanvasElement, inv: Invitation, draw: (t: number) => void, motion: HTMLVideoElement | null, audio: AudioBuffer | null, progress: (pct: number) => void, signal: AbortSignal) {
  const { FFmpeg } = await import("@ffmpeg/ffmpeg");
  const { toBlobURL } = await import("@ffmpeg/util");
  const ffmpeg = new FFmpeg();
  const coreURL = await toBlobURL(core.url, "text/javascript"), wasmURL = await toBlobURL(wasm.url, "application/wasm");
  let stream: MediaStream | null = null, actx: AudioContext | null = null;
  const abort = () => ffmpeg.terminate(); signal.addEventListener("abort", abort, { once: true });
  try {
    await ffmpeg.load({ coreURL, wasmURL });
    if (signal.aborted) throw new DOMException("Annulé", "AbortError");
    const mime = ["video/webm;codecs=vp8,opus", "video/webm"].find((value) => MediaRecorder.isTypeSupported(value));
    if (!mime) throw new Error("L’enregistrement vidéo n’est pas disponible sur ce navigateur.");
    stream = canvas.captureStream(ELITE_VIDEO_FPS);
    let music: AudioBufferSourceNode | null = null;
    if (audio) { actx = new AudioContext(); await actx.resume(); const dest = actx.createMediaStreamDestination(); music = actx.createBufferSource(); music.buffer = audio; music.connect(dest); for (const track of dest.stream.getAudioTracks()) stream.addTrack(track); }
    draw(0);
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const finished = new Promise<void>((resolve, reject) => { recorder.onstop = () => resolve(); recorder.onerror = () => reject(new Error("L’enregistrement s’est interrompu.")); });
    if (motion) { motion.currentTime = 0; motion.loop = true; await motion.play(); }
    recorder.start(); music?.start(); const start = performance.now();
    await new Promise<void>((resolve) => { const tick = () => { const t = (performance.now() - start) / 1000; if (signal.aborted || t >= ELITE_VIDEO_DURATION) { resolve(); return; } draw(t); progress(Math.round(t / ELITE_VIDEO_DURATION * 70)); requestAnimationFrame(tick); }; tick(); });
    recorder.stop(); music?.stop(); await finished;
    if (signal.aborted) throw new DOMException("Annulé", "AbortError");
    await ffmpeg.writeFile("input.webm", new Uint8Array(await new Blob(chunks).arrayBuffer()));
    ffmpeg.on("progress", ({ progress: value }) => progress(70 + Math.min(29, Math.round(value * 29))));
    const code = await ffmpeg.exec(["-i", "input.webm", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-t", String(ELITE_VIDEO_DURATION), "-movflags", "+faststart", "output.mp4"]);
    if (code !== 0) throw new Error("La conversion MP4 a échoué. Essayez depuis un ordinateur récent.");
    const data = await ffmpeg.readFile("output.mp4");
    if (typeof data === "string") throw new Error("Le fichier MP4 est invalide.");
    progress(100); return new Blob([new Uint8Array(data)], { type: "video/mp4" });
  } finally { signal.removeEventListener("abort", abort); ffmpeg.terminate(); URL.revokeObjectURL(coreURL); URL.revokeObjectURL(wasmURL); motion?.pause(); stream?.getTracks().forEach((track) => track.stop()); await actx?.close(); }
}