/** Vidéo de décor personnel : même bucket privé que les photos, servie par URL signée. */
export const MEDIA_BUCKET = "invitation-photos";
export const VIDEO_PREFIX = "videos";
export const MAX_VIDEO_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 60;
export const VIDEO_ACCEPT = "video/mp4,video/webm";

export type VideoType = "video/mp4" | "video/webm";

export type InvitationVideo = {
  /** URL signée du fichier vidéo (mp4 ou webm). */
  url: string;
  /** Image de secours affichée avant lecture ou si les animations sont réduites. */
  poster?: string;
  /** Durée en secondes, bornée côté serveur à MAX_VIDEO_SECONDS. */
  duration?: number;
};

export function videoFileType(name: string): VideoType | null {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (ext === "mp4" || ext === "m4v") return "video/mp4";
  if (ext === "webm") return "video/webm";
  return null;
}

export function videoFileError(name: string, size: number): string | null {
  if (!videoFileType(name)) return "Choisissez une vidéo MP4 ou WebM.";
  if (size <= 0) return "Ce fichier est vide.";
  if (size > MAX_VIDEO_BYTES) return `Vidéo trop lourde (${Math.ceil(size / 1024 / 1024)} Mo). Maximum ${MAX_VIDEO_BYTES / 1024 / 1024} Mo.`;
  return null;
}

export function videoDurationError(duration: number): string | null {
  if (!Number.isFinite(duration) || duration <= 0) return "Impossible de lire la durée de cette vidéo.";
  if (duration > MAX_VIDEO_SECONDS) return `Vidéo trop longue (${Math.round(duration)} s). Maximum ${MAX_VIDEO_SECONDS} s.`;
  return null;
}

/** Instant (en secondes) choisi pour l'affiche de secours. */
export function posterSeekTime(duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return Math.min(1, duration / 2);
}

export function isVideoHash(value: string): boolean {
  return /^[a-f0-9]{64}$/.test(value);
}

export function videoExtension(type: VideoType): "mp4" | "webm" {
  return type === "video/webm" ? "webm" : "mp4";
}

function httpsUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : undefined;
  } catch {
    return undefined;
  }
}

/** Ne garde qu'une vidéo servie en HTTPS ; les liens fabriqués (data:, javascript:) sont ignorés. */
export function sanitizeVideo(value: unknown): InvitationVideo | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  const url = httpsUrl(raw["url"]);
  if (!url) return undefined;
  const poster = httpsUrl(raw["poster"]);
  const duration = typeof raw["duration"] === "number" && Number.isFinite(raw["duration"])
    ? Math.min(MAX_VIDEO_SECONDS, Math.max(0, raw["duration"]))
    : undefined;
  return {
    url,
    ...(poster ? { poster } : {}),
    ...(duration !== undefined ? { duration } : {}),
  };
}
