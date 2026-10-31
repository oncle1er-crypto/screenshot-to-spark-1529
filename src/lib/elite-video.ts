import { ELITE_BY_ID, type EliteModel } from "@/lib/elite";
import { clampVolume, formatDate, type Invitation } from "@/lib/invitation";
import { loadImage } from "@/lib/video-render";

export const ELITE_VIDEO_WIDTH = 720;
export const ELITE_VIDEO_HEIGHT = 1280;
export const ELITE_VIDEO_FPS = 30;
export const ELITE_VIDEO_DURATION = 16;
export const ELITE_MUSIC_START = 0;

export function eliteVideoPhase(t: number) {
  return t < 2.2 ? "opening" : t < 7.2 ? "scene" : "invitation";
}

type Visuals = { envelope: HTMLImageElement; scene: HTMLImageElement | null; motion: HTMLVideoElement | null };
const W = ELITE_VIDEO_WIDTH, H = ELITE_VIDEO_HEIGHT;

function fillImage(ctx: CanvasRenderingContext2D, img: CanvasImageSource, width: number, height: number, zoom = 1) {
  const ratio = Math.max(W / width, H / height) * zoom;
  ctx.drawImage(img, (W - width * ratio) / 2, (H - height * ratio) / 2, width * ratio, height * ratio);
}

function lines(ctx: CanvasRenderingContext2D, text: string, y: number, size: number, family: string, max = W - 120) {
  ctx.font = `${size}px ${family}`;
  const words = text.split(/\s+/); let line = "";
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > max && line) { ctx.fillText(line, W / 2, y, max); y += size * 1.3; line = word; }
    else line = `${line} ${word}`.trim();
  }
  if (line) ctx.fillText(line, W / 2, y, max);
  return y + size * 1.3;
}

export function drawEliteVideo(ctx: CanvasRenderingContext2D, inv: Invitation, model: EliteModel, assets: Visuals, t: number) {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = model.paper; ctx.fillRect(0, 0, W, H);
  const phase = eliteVideoPhase(t);
  if (phase !== "invitation" && assets.scene) {
    if (assets.motion && assets.motion.readyState >= 2) fillImage(ctx, assets.motion, assets.motion.videoWidth, assets.motion.videoHeight);
    else fillImage(ctx, assets.scene, assets.scene.width, assets.scene.height, 1.05);
    ctx.fillStyle = model.paper; ctx.globalAlpha = .25; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
  ctx.textAlign = "center"; ctx.fillStyle = phase === "invitation" || !assets.scene ? model.paperInk : model.ink;
  if (phase === "invitation") {
    ctx.strokeStyle = model.accent; ctx.lineWidth = 2; ctx.strokeRect(35, 45, W - 70, H - 90);
  }
  const alpha = Math.max(0, Math.min(1, (t - (phase === "invitation" ? 7.2 : 1.8)) / 1.2));
  ctx.globalAlpha = alpha;
  ctx.font = "22px Montserrat"; ctx.fillText(inv.type.toUpperCase(), W / 2, 230);
  const y = lines(ctx, inv.title, 410, 78, '"Parisienne", cursive');
  if (phase === "invitation") {
    let bottom = lines(ctx, formatDate(inv.date), Math.max(640, y + 60), 30, '"Cormorant Garamond", serif');
    bottom = lines(ctx, inv.time.replace(":", "h"), bottom + 20, 24, "Montserrat");
    bottom = lines(ctx, inv.place, bottom + 35, 32, '"Cormorant Garamond", serif');
    bottom = lines(ctx, inv.address, bottom + 15, 20, "Montserrat");
    if (inv.message) lines(ctx, inv.message, bottom + 55, 25, '"Cormorant Garamond", serif');
  }
  ctx.globalAlpha = 1;
  if (t < 2.2) {
    const progress = Math.min(1, t / 1.8), ease = progress * progress * (3 - 2 * progress);
    for (const left of [true, false]) {
      ctx.save();
      const edge = left ? 0 : W, half = W / 2;
      if (model.opening === "gatefold") { ctx.translate(edge, 0); ctx.scale(Math.max(.001, Math.cos(ease * Math.PI / 2)), 1); ctx.translate(-edge, 0); }
      else ctx.translate((left ? -1 : 1) * half * ease, 0);
      ctx.beginPath(); ctx.rect(left ? 0 : half, 0, half, H); ctx.clip();
      fillImage(ctx, assets.envelope, assets.envelope.width, assets.envelope.height, model.envZoom);
      ctx.restore();
    }
    ctx.globalAlpha = Math.max(0, 1 - t / .6); ctx.fillStyle = model.seal;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 65 * (1 + t * .4), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = model.sealInk; ctx.font = '42px "Parisienne", cursive';
    const initials = inv.title.split(/&| et /i).map((name) => name.trim()[0] ?? "").join(" & ");
    ctx.fillText(initials, W / 2, H / 2 + 12); ctx.globalAlpha = 1;
  }
}

export async function exportEliteVideo(inv: Invitation, canvas: HTMLCanvasElement, onProgress: (pct: number) => void, signal: AbortSignal) {
  const model = inv.elite ? ELITE_BY_ID[inv.elite] : undefined;
  if (!model) throw new Error("Choisissez d’abord un modèle Élite.");
  const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource, canEncodeVideo, canEncodeAudio } = await import("mediabunny");
  const hardware = await canEncodeVideo("avc", { width: W, height: H });
  const [envelope, scene] = await Promise.all([loadImage(model.envelope), model.scene ? loadImage(model.scene) : Promise.resolve(null)]);
  if (!envelope || (model.scene && !scene)) throw new Error("Le décor n’a pas pu être chargé. Réessayez.");
  await document.fonts.ready;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("La création vidéo est indisponible.");
  let motion: HTMLVideoElement | null = null;
  if (model.video) {
    const urls = [model.webm, model.video].filter((url): url is string => Boolean(url));
    let loaded = false;
    for (const url of urls) {
      motion = document.createElement("video"); motion.crossOrigin = "anonymous"; motion.muted = true; motion.preload = "auto";
      loaded = await new Promise<boolean>((resolve) => { const timer = setTimeout(() => resolve(false), 15000); motion?.addEventListener("loadeddata", () => { clearTimeout(timer); resolve(true); }, { once: true }); motion?.addEventListener("error", () => { clearTimeout(timer); resolve(false); }, { once: true }); if (motion) { motion.src = url; motion.load(); } });
      if (loaded) break;
    }
    if (!loaded) throw new Error("La vidéo du décor n’a pas pu être chargée.");
  }
  const target = new BufferTarget(), output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new CanvasSource(canvas, { codec: "avc", bitrate: 3_000_000 }); output.addVideoTrack(source, { frameRate: ELITE_VIDEO_FPS });
  try {
    let buffer: AudioBuffer | null = null;
    if (inv.music?.enabled && inv.music.url) {
      if (/youtu/i.test(inv.music.url)) throw new Error("Choisissez un fichier musical MP3 ou audio direct : un lien YouTube ne peut pas être exporté.");
      const response = await fetch(inv.music.url, { signal }); if (!response.ok) throw new Error("La musique n’a pas pu être chargée.");
      const audioContext = new AudioContext();
      let decoded: AudioBuffer;
      try { decoded = await audioContext.decodeAudioData(await response.arrayBuffer()); } finally { await audioContext.close(); }
      const offline = new OfflineAudioContext(2, ELITE_VIDEO_DURATION * 48000, 48000);
      const music = offline.createBufferSource(); music.buffer = decoded; music.loop = true;
      const gain = offline.createGain(); gain.gain.value = clampVolume(inv.music.volume);
      gain.gain.setValueAtTime(gain.gain.value, ELITE_VIDEO_DURATION - .5); gain.gain.linearRampToValueAtTime(0, ELITE_VIDEO_DURATION);
      music.connect(gain).connect(offline.destination); music.start(ELITE_MUSIC_START);
      buffer = await offline.startRendering();
      if (!await canEncodeAudio("aac")) { const { registerAacEncoder } = await import("@mediabunny/aac-encoder"); registerAacEncoder(); }
    }
    if (!hardware) {
      const { recordEliteFallback } = await import("@/lib/elite-video-fallback");
      return await recordEliteFallback(canvas, inv, (t) => drawEliteVideo(ctx, inv, model, { envelope, scene, motion }, t), motion, buffer, onProgress, signal);
    }
    const audioSource = buffer ? new AudioBufferSource({ codec: "aac", bitrate: 128_000 }) : null;
    if (audioSource) output.addAudioTrack(audioSource);
    await output.start();
    const frameCount = ELITE_VIDEO_DURATION * ELITE_VIDEO_FPS;
    for (let frame = 0; frame < frameCount; frame++) {
      if (signal.aborted) throw new DOMException("Annulé", "AbortError");
      const t = frame / ELITE_VIDEO_FPS;
      if (motion && motion.duration > 0 && t < 7.2) {
        const seek = t % motion.duration;
        if (Math.abs(motion.currentTime - seek) > .015) await new Promise<void>((resolve, reject) => { const timer = setTimeout(() => reject(new Error("La lecture du décor s’est interrompue.")), 5000); motion?.addEventListener("seeked", () => { clearTimeout(timer); resolve(); }, { once: true }); if (motion) motion.currentTime = seek; });
      }
      drawEliteVideo(ctx, inv, model, { envelope, scene, motion }, t);
      await source.add(t, 1 / ELITE_VIDEO_FPS);
      if (frame % 6 === 0) { onProgress(Math.round(frame / frameCount * 95)); await new Promise((r) => setTimeout(r, 0)); }
    }
    source.close(); if (audioSource && buffer) { await audioSource.add(buffer); audioSource.close(); }
    await output.finalize(); if (!target.buffer) throw new Error("Le fichier vidéo est vide.");
    onProgress(100); return new Blob([target.buffer], { type: "video/mp4" });
  } catch (error) { if (output.state !== "finalized" && output.state !== "canceled") await output.cancel(); throw error; }
  finally { motion?.pause(); motion?.removeAttribute("src"); motion?.load(); }
}