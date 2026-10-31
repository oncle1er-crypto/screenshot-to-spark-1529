export const MAX_MUSIC_BYTES = 5 * 1024 * 1024;
export const MUSIC_ACCEPT = ".mp3,.ogg,.m4a,.wav,audio/mpeg,audio/ogg,audio/mp4,audio/wav";

export function musicFileType(name: string): string | undefined {
  const extension = name.toLowerCase().split(".").pop();
  return ({ mp3: "audio/mpeg", ogg: "audio/ogg", m4a: "audio/mp4", wav: "audio/wav" } as Record<string, string>)[extension ?? ""];
}

export function musicFileError(name: string, size: number): string | null {
  if (!musicFileType(name)) return "Choisissez un fichier MP3, OGG, M4A ou WAV.";
  if (size === 0) return "Ce fichier est vide.";
  if (size > MAX_MUSIC_BYTES) return "Cette musique dépasse 5 Mo. Choisissez un fichier plus léger.";
  return null;
}

export function isAudioPayload(bytes: Uint8Array, type: string): boolean {
  const tag = (offset: number, length: number) => String.fromCharCode(...bytes.slice(offset, offset + length));
  if (type === "audio/mpeg") return tag(0, 3) === "ID3" || (bytes[0] === 255 && ((bytes[1] ?? 0) & 224) === 224);
  if (type === "audio/ogg") return tag(0, 4) === "OggS";
  if (type === "audio/mp4") return tag(4, 4) === "ftyp";
  if (type === "audio/wav") return tag(0, 4) === "RIFF" && tag(8, 4) === "WAVE";
  return false;
}