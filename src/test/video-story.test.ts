import { describe, expect, it } from "vitest";
import { DEMO } from "@/lib/invitation";
import { buildScenes, fileName, pickMimeType, sceneAt, totalDuration, VIDEO_W, VIDEO_H } from "@/lib/video-story";

describe("vidéo stories", () => {
  it("est en Full HD vertical", () => { expect([VIDEO_W, VIDEO_H]).toEqual([1080, 1920]); });
  it("reprend les mots de l'invitation", () => {
    const s = buildScenes(DEMO);
    expect(s[0]).toMatchObject({ kind: "cover", title: "Awa & Kouadio" });
    expect(s.some((x) => x.kind === "program")).toBe(true);
    expect(s.at(-1)!.kind).toBe("outro");
  });
  it("inclut les photos (4 max)", () => {
    const s = buildScenes({ ...DEMO, photos: ["a", "b", "c", "d", "e"] });
    expect(s.filter((x) => x.kind === "photo")).toHaveLength(4);
  });
  it("situe le temps dans la bonne scène", () => {
    const s = buildScenes(DEMO);
    expect(sceneAt(s, 0).index).toBe(0);
    expect(sceneAt(s, 5.5).index).toBe(1);
    expect(sceneAt(s, totalDuration(s) + 10)).toEqual({ index: s.length - 1, progress: 1 });
  });
  it("préfère le MP4", () => {
    expect(pickMimeType(() => true)).toContain("mp4");
    expect(pickMimeType((t) => t.startsWith("video/webm"))).toContain("webm");
    expect(pickMimeType(() => false)).toBeNull();
  });
  it("nomme le fichier", () => { expect(fileName(DEMO, "video/mp4")).toBe("awa-kouadio-story.mp4"); });
});
