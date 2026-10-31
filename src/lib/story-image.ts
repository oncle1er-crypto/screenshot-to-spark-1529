/** Visuel vertical 1080×1920 (statut WhatsApp / story) généré dans le navigateur. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/); const lines: string[] = []; let line = "";
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

export async function renderStory(title: string, url: string): Promise<Blob> {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const ctx = c.getContext("2d"); if (!ctx) throw new Error("Canvas indisponible");
  // Palette de l'image exportée (fichier autonome, hors thème de l'interface).
  const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#fbf3ee"); g.addColorStop(1, "#f1d9d6");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = "#c98a92"; ctx.lineWidth = 4; ctx.strokeRect(70, 70, 940, 1780); ctx.strokeRect(90, 90, 900, 1740);
  await document.fonts?.ready;
  ctx.textAlign = "center"; ctx.fillStyle = "#9b4f5c";
  ctx.font = "500 40px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("VOUS ÊTES INVITÉ(E)", 540, 520);
  ctx.fillStyle = "#2b1d20"; ctx.font = "700 92px Georgia, serif";
  const lines = wrap(ctx, title || "Notre événement", 820);
  lines.forEach((l, i) => ctx.fillText(l, 540, 760 + i * 110));
  const y = 760 + lines.length * 110 + 60;
  ctx.fillStyle = "#9b4f5c"; ctx.fillRect(440, y, 200, 4);
  ctx.fillStyle = "#2b1d20"; ctx.font = "400 46px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Confirmez votre présence", 540, y + 120);
  ctx.fillText("via votre lien personnel", 540, y + 185);
  ctx.fillStyle = "#6b5559"; ctx.font = "400 34px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(url.replace(/^https?:\/\//, ""), 540, 1700);
  return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Export impossible"))), "image/png"));
}

/** Partage natif (téléphone) si possible, sinon téléchargement. */
export async function downloadStory(title: string, url: string) {
  const blob = await renderStory(title, url);
  const file = new File([blob], "story-invitation.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title }); return; } catch { /* annulé */ } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
