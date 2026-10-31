import { describe, expect, it } from "vitest";
import { isAudioPayload, musicFileError, musicFileType } from "./music-upload";

describe("import musical", () => {
  it("accepte les formats musicaux pris en charge depuis l’appareil", () => {
    expect(musicFileType("CHANSON.MP3")).toBe("audio/mpeg");
    expect(musicFileType("piste.m4a")).toBe("audio/mp4");
    expect(musicFileType("piste.ogg")).toBe("audio/ogg");
    expect(musicFileType("piste.wav")).toBe("audio/wav");
    expect(musicFileError("photo.png", 200)).not.toBeNull();
  });
  it("refuse les fichiers vides et ceux dépassant la limite", () => {
    expect(musicFileError("piste.mp3", 0)).not.toBeNull();
    expect(musicFileError("piste.mp3", 5 * 1024 * 1024)).toBeNull();
    expect(musicFileError("piste.mp3", 5 * 1024 * 1024 + 1)).not.toBeNull();
  });
  it("vérifie le contenu audio plutôt que le seul nom du fichier", () => {
    expect(isAudioPayload(new TextEncoder().encode("ID3audio"), "audio/mpeg")).toBe(true);
    expect(isAudioPayload(new TextEncoder().encode("not audio"), "audio/mpeg")).toBe(false);
  });
});