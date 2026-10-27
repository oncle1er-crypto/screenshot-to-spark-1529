import royalGold from "@/assets/royal-gold.webp.asset.json";
import romanticBloom from "@/assets/romantic-bloom.webp.asset.json";
import africanHeritage from "@/assets/african-heritage.webp.asset.json";
import cinematicCover from "@/assets/cinematic-cover.webp.asset.json";
import type { ThemeId } from "@/lib/invitation";

/** Decorative AI-generated artwork per Premium theme (backgrounds only — text stays HTML). */
export const THEME_ART: Partial<Record<ThemeId, string>> = {
  royal: royalGold.url,
  romantique: romanticBloom.url,
  afrique: africanHeritage.url,
};

export const CINEMATIC_COVER = cinematicCover.url;
