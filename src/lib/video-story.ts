import { formatDate, type Invitation } from "@/lib/invitation";

/** Format vertical Full HD des stories / reels. */
export const VIDEO_W = 1080;
export const VIDEO_H = 1920;
export const VIDEO_FPS = 30;

export type Scene =
  | { kind: "cover"; duration: number; title: string; welcome: string; date: string }
  | { kind: "message"; duration: number; text: string; families: string }
  | { kind: "when"; duration: number; date: string; time: string; place: string; address: string }
  | { kind: "program"; duration: number; steps: { time: string; label: string }[] }
  | { kind: "photo"; duration: number; src: string }
  | { kind: "outro"; duration: number; title: string; line: string };

/** Construit la suite de scènes à partir du contenu de l'invitation (mêmes mots que la page invité). */
export function buildScenes(inv: Invitation): Scene[] {
  const s: Scene[] = [
    { kind: "cover", duration: 5, title: inv.title, welcome: inv.welcome || "Cordialement invité(e)", date: formatDate(inv.date) },
  ];
  if (inv.message || inv.families || inv.hosts)
    s.push({ kind: "message", duration: 5, text: inv.message, families: inv.families || inv.hosts });
  s.push({ kind: "when", duration: 5, date: formatDate(inv.date), time: inv.time.replace(":", "H"), place: inv.place, address: inv.address });
  const steps = inv.program.filter((p) => p.label).slice(0, 6);
  if (steps.length) s.push({ kind: "program", duration: 4 + steps.length, steps });
  for (const src of (inv.photos ?? []).filter((p) => p.trim()).slice(0, 4)) s.push({ kind: "photo", duration: 3.5, src });
  s.push({ kind: "outro", duration: 4, title: inv.title, line: "Nous avons hâte de vous retrouver" });
  return s;
}

export function totalDuration(scenes: Scene[]): number {
  return scenes.reduce((a, b) => a + b.duration, 0);
}

/** Scène active au temps t (secondes) et progression 0–1 dans cette scène. */
export function sceneAt(scenes: Scene[], t: number): { index: number; progress: number } {
  let acc = 0;
  for (let i = 0; i < scenes.length; i++) {
    const d = scenes[i]!.duration;
    if (t < acc + d) return { index: i, progress: Math.max(0, (t - acc) / d) };
    acc += d;
  }
  return { index: scenes.length - 1, progress: 1 };
}

/** Type MIME enregistrable : MP4 si le navigateur le permet, sinon WebM. */
export function pickMimeType(isSupported: (t: string) => boolean): string | null {
  const c = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  return c.find(isSupported) ?? null;
}

export function fileName(inv: Invitation, mime: string): string {
  const slug = inv.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "invitation";
  return `${slug}-story.${mime.includes("mp4") ? "mp4" : "webm"}`;
}
