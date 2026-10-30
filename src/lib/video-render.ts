import type { Invitation, ThemeId } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";
import { templateArt } from "@/lib/templates";
import { VIDEO_H, VIDEO_W, sceneAt, type Scene } from "@/lib/video-story";

type Palette = { bg1: string; bg2: string; card: string; ink: string; accent: string };
const PALETTES: Record<ThemeId, Palette> = {
  royal: { bg1: "#0b0b0d", bg2: "#2a2112", card: "rgba(10,10,12,0.72)", ink: "#f5ead2", accent: "#d4af37" },
  romantique: { bg1: "#f7e3e3", bg2: "#e8b7bf", card: "rgba(255,248,246,0.82)", ink: "#4a2a31", accent: "#b25a72" },
  jardin: { bg1: "#f6e7ea", bg2: "#d9b8c0", card: "rgba(255,255,255,0.72)", ink: "#4b3036", accent: "#b8925a" },
  atelier: { bg1: "#efe6da", bg2: "#c9b49a", card: "rgba(252,248,240,0.86)", ink: "#4a2f2a", accent: "#7a2a33" },
  polaroid: { bg1: "#efe9df", bg2: "#d9c7ae", card: "rgba(255,253,248,0.92)", ink: "#2b2622", accent: "#c0563f" },
  kraft: { bg1: "#3b2a1e", bg2: "#b08a5e", card: "rgba(196,160,118,0.88)", ink: "#3a2616", accent: "#a8741f" },
  nature: { bg1: "#eef1e6", bg2: "#a9b996", card: "rgba(250,248,240,0.85)", ink: "#2f3b2a", accent: "#6d7f55" },
  moderne: { bg1: "#f4f4f4", bg2: "#bdbdbd", card: "rgba(255,255,255,0.88)", ink: "#111111", accent: "#777777" },
  afrique: { bg1: "#3a1a0e", bg2: "#a24a22", card: "rgba(40,18,8,0.72)", ink: "#f8e6c8", accent: "#e0a63a" },
  corporate: { bg1: "#0d1b2e", bg2: "#1f3b63", card: "rgba(10,22,40,0.78)", ink: "#e8eef7", accent: "#9fb8d8" },
};

export type Assets = { bg: HTMLImageElement | null; photos: Map<string, HTMLImageElement> };

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}

export async function loadAssets(inv: Invitation, scenes: Scene[]): Promise<Assets> {
  const art = inv.cover || templateArt(inv) || THEME_ART[inv.theme];
  const bg = art ? await loadImage(art) : null;
  const photos = new Map<string, HTMLImageElement>();
  for (const s of scenes) if (s.kind === "photo") { const i = await loadImage(s.src); if (i) photos.set(s.src, i); }
  return { bg, photos };
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, zoom: number) {
  const r = Math.max(VIDEO_W / img.width, VIDEO_H / img.height) * zoom;
  const w = img.width * r, h = img.height * r;
  ctx.drawImage(img, (VIDEO_W - w) / 2, (VIDEO_H - h) / 2, w, h);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number): number {
  const words = text.split(/ +/).filter(Boolean);
  let line = "", yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lh;
}

/** Dessine l'image de la vidéo au temps t (secondes). */
export function drawFrame(ctx: CanvasRenderingContext2D, inv: Invitation, scenes: Scene[], assets: Assets, t: number) {
  const p = { ...(PALETTES[inv.theme] ?? PALETTES.royal) };
  const { index, progress } = sceneAt(scenes, t);
  const scene = scenes[index]!;
  const serif = "'Cormorant Garamond', 'Playfair Display', Georgia, serif";

  // Fond
  const g = ctx.createLinearGradient(0, 0, 0, VIDEO_H);
  g.addColorStop(0, p.bg1); g.addColorStop(1, p.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);
  if (assets.bg) { ctx.globalAlpha = 0.9; cover(ctx, assets.bg, 1.05 + t * 0.004); ctx.globalAlpha = 1; }

  // Particules
  ctx.fillStyle = p.accent;
  for (let i = 0; i < 28; i++) {
    const x = (i * 397) % VIDEO_W, y = (VIDEO_H - ((t * (30 + (i % 5) * 12) + i * 211) % VIDEO_H));
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + i);
    ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3) * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Fondu d'entrée / sortie de scène
  const fade = Math.min(ease(progress * scene.duration / 0.8), ease((1 - progress) * scene.duration / 0.6));
  const rise = (1 - ease(progress * scene.duration / 1.2)) * 60;

  if (scene.kind === "photo") {
    const img = assets.photos.get(scene.src);
    if (!img) return;
    // Photo encadrée façon Polaroid, posée sur la couverture, légère rotation et zoom lent.
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(VIDEO_W / 2, VIDEO_H / 2 + rise);
    ctx.rotate((-3 + progress * 2) * Math.PI / 180);
    const s = 1 + progress * 0.04; ctx.scale(s, s);
    const fw = 760, side = fw - 60, fh = side + 200;
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 70; ctx.shadowOffsetY = 30;
    ctx.fillStyle = "#fdfbf6"; ctx.fillRect(-fw / 2, -fh / 2, fw, fh);
    ctx.shadowColor = "transparent";
    const r = Math.max(side / img.width, side / img.height);
    const sw = side / r, sh = side / r;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, -side / 2, -fh / 2 + 30, side, side);
    ctx.fillStyle = "#2b2622"; ctx.textAlign = "center"; ctx.font = `64px Caveat, "Great Vibes", cursive`;
    ctx.fillText(inv.title, 0, fh / 2 - 70);
    ctx.restore();
    return;
  }

  // Carte centrale
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(0, rise);
  const cx = VIDEO_W / 2, cw = 820, ch = 1180, x0 = cx - cw / 2, y0 = (VIDEO_H - ch) / 2;
  ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 60;
  const float = !!inv.cover && scene.kind === "cover";
  if (float) {
    // Texte flottant : voile dégradé sur l'image, texte clair ombré, sans panneau.
    ctx.restore(); ctx.save();
    const sg = ctx.createLinearGradient(0, 0, 0, VIDEO_H);
    sg.addColorStop(0, "rgba(0,0,0,0.5)"); sg.addColorStop(0.3, "rgba(0,0,0,0.1)"); sg.addColorStop(0.6, "rgba(0,0,0,0.25)"); sg.addColorStop(1, "rgba(0,0,0,0.75)");
    ctx.fillStyle = sg; ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);
    ctx.globalAlpha = fade; ctx.translate(0, rise);
    ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 3;
    p.ink = "#fbf7f0"; p.accent = "#fbf7f0";
  } else {
    ctx.fillStyle = p.card; ctx.beginPath(); ctx.roundRect(x0, y0, cw, ch, 28); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x0 + 24, y0 + 24, cw - 48, ch - 48, 18); ctx.stroke();
  }
  ctx.textAlign = "center"; ctx.fillStyle = p.ink;
  const max = cw - 140;

  const label = (txt: string, y: number) => {
    ctx.fillStyle = p.accent; ctx.font = `600 30px Montserrat, sans-serif`;
    ctx.fillText(txt.toUpperCase().split("").join(" "), cx, y); ctx.fillStyle = p.ink;
  };

  if (scene.kind === "cover") {
    label(inv.type, y0 + 220);
    ctx.font = `italic 500 110px ${serif}`;
    const parts = scene.title.split("&").map((s) => s.trim());
    if (parts.length === 2) {
      ctx.fillText(parts[0]!, cx, y0 + 470);
      ctx.fillStyle = p.accent; ctx.font = `italic 80px ${serif}`; ctx.fillText("&", cx, y0 + 580); ctx.fillStyle = p.ink;
      ctx.font = `italic 500 110px ${serif}`; ctx.fillText(parts[1]!, cx, y0 + 710);
    } else wrap(ctx, scene.title, cx, y0 + 520, max, 120);
    ctx.font = `44px ${serif}`; ctx.fillText(scene.date, cx, y0 + 880);
    ctx.font = `italic 40px ${serif}`; ctx.globalAlpha = fade * 0.85; ctx.fillText(scene.welcome, cx, y0 + 970);
  } else if (scene.kind === "message") {
    label("Avec joie", y0 + 240);
    ctx.font = `italic 64px ${serif}`;
    const y = wrap(ctx, `«\u00a0${scene.text}\u00a0»`, cx, y0 + 420, max, 84);
    ctx.font = `38px Montserrat, sans-serif`; ctx.globalAlpha = fade * 0.8; wrap(ctx, scene.families, cx, y + 60, max, 52);
  } else if (scene.kind === "when") {
    label("Rendez-vous", y0 + 240);
    ctx.font = `600 64px ${serif}`; const y = wrap(ctx, scene.date, cx, y0 + 420, max, 80);
    ctx.fillStyle = p.accent; ctx.font = `600 54px Montserrat, sans-serif`; ctx.fillText(scene.time, cx, y + 40); ctx.fillStyle = p.ink;
    ctx.font = `600 56px ${serif}`; const y2 = wrap(ctx, scene.place, cx, y + 200, max, 70);
    ctx.font = `34px Montserrat, sans-serif`; ctx.globalAlpha = fade * 0.8; wrap(ctx, scene.address, cx, y2 + 20, max, 48);
  } else if (scene.kind === "program") {
    label("Programme", y0 + 200);
    const step = Math.min(150, 820 / scene.steps.length);
    scene.steps.forEach((s, i) => {
      const appear = ease((progress * scene.duration - 0.6 - i * 0.6) / 0.6);
      ctx.globalAlpha = fade * appear;
      const y = y0 + 340 + i * step;
      ctx.fillStyle = p.accent; ctx.font = `600 38px Montserrat, sans-serif`; ctx.fillText(s.time.replace(":", "H"), cx, y);
      ctx.fillStyle = p.ink; ctx.font = `52px ${serif}`; ctx.fillText(s.label, cx, y + 62);
    });
  } else if (scene.kind === "outro") {
    ctx.font = `italic 64px ${serif}`; wrap(ctx, scene.line, cx, y0 + 420, max, 84);
    ctx.font = `italic 500 100px ${serif}`; wrap(ctx, scene.title, cx, y0 + 720, max, 110);
    ctx.fillStyle = p.accent; ctx.font = `600 30px Montserrat, sans-serif`; ctx.fillText("E C F   I N V I T A T I O N S", cx, y0 + ch - 110);
  }
  ctx.restore();
}
