import { describe, expect, it } from "vitest";
import {
  MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS,
  posterSeekTime, sanitizeVideo, videoDurationError, videoFileError, videoFileType,
} from "@/lib/video-upload";
import { DEMO, decodeInvitation, encodeInvitation, type Invitation } from "@/lib/invitation";

describe("contrôle des fichiers vidéo", () => {
  it("accepte MP4 et WebM, refuse les autres formats", () => {
    expect(videoFileType("decor.MP4")).toBe("video/mp4");
    expect(videoFileType("decor.webm")).toBe("video/webm");
    expect(videoFileType("decor.mov")).toBeNull();
    expect(videoFileError("decor.mov", 1024)).toMatch(/MP4 ou WebM/);
  });

  it("borne la taille et la durée", () => {
    expect(videoFileError("decor.mp4", 1024)).toBeNull();
    expect(videoFileError("decor.mp4", MAX_VIDEO_BYTES + 1)).toMatch(/trop lourde/);
    expect(videoDurationError(MAX_VIDEO_SECONDS)).toBeNull();
    expect(videoDurationError(MAX_VIDEO_SECONDS + 0.5)).toMatch(/trop longue/);
    expect(videoDurationError(Number.NaN)).toMatch(/durée/);
  });

  it("choisit une affiche à un instant sûr", () => {
    expect(posterSeekTime(0)).toBe(0);
    expect(posterSeekTime(0.4)).toBe(0.2);
    expect(posterSeekTime(20)).toBe(1);
  });
});

describe("sanitizeVideo", () => {
  it("ne garde qu'une URL HTTPS et borne la durée", () => {
    expect(sanitizeVideo({ url: "https://exemple.test/v.mp4", duration: 900 })).toEqual({ url: "https://exemple.test/v.mp4", duration: MAX_VIDEO_SECONDS });
    expect(sanitizeVideo({ url: "javascript:alert(1)" })).toBeUndefined();
    expect(sanitizeVideo({ url: "data:video/mp4;base64,AAAA" })).toBeUndefined();
    expect(sanitizeVideo(null)).toBeUndefined();
  });

  it("conserve l'affiche et ignore les valeurs non textuelles", () => {
    expect(sanitizeVideo({ url: "https://exemple.test/v.mp4", poster: 42 })).toEqual({ url: "https://exemple.test/v.mp4" });
    expect(sanitizeVideo({ url: "https://exemple.test/v.mp4", poster: "https://exemple.test/a.jpg" }))
      .toEqual({ url: "https://exemple.test/v.mp4", poster: "https://exemple.test/a.jpg" });
  });
});

describe("lien d'invitation avec vidéo", () => {
  const video = {
    url: "https://exemple.test/storage/videos/abc.mp4?token=t",
    poster: "https://exemple.test/storage/videos/abc.jpg",
    duration: 55.9,
  };

  it("survit à l'encodage puis au décodage", () => {
    const code = encodeInvitation({ ...DEMO, video } as Invitation);
    expect(decodeInvitation(code)?.video).toEqual(video);
  });

  it("écarte une vidéo falsifiée du lien", () => {
    const code = encodeInvitation({ ...DEMO, video: { url: "javascript:alert(1)" } } as unknown as Invitation);
    expect(decodeInvitation(code)?.video).toBeUndefined();
  });
});
