import { describe, expect, it } from "vitest";
import { eliteVideoPhase, ELITE_MUSIC_START, ELITE_VIDEO_DURATION, ELITE_VIDEO_WIDTH, ELITE_VIDEO_HEIGHT } from "@/lib/elite-video";
describe("Ouverture Élite pour WhatsApp", () => {
  it("démarre la musique avec l’ouverture", () => { expect(ELITE_MUSIC_START).toBe(0); expect(eliteVideoPhase(0)).toBe("opening"); });
  it("reprend les transitions du lecteur", () => { expect(eliteVideoPhase(2.2)).toBe("scene"); expect(eliteVideoPhase(7.2)).toBe("invitation"); });
  it("exporte une vidéo verticale de 16 secondes", () => { expect([ELITE_VIDEO_WIDTH, ELITE_VIDEO_HEIGHT, ELITE_VIDEO_DURATION]).toEqual([720, 1280, 16]); });
});