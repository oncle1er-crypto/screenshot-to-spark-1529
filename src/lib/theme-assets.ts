import royalGold from "@/assets/royal-gold.webp.asset.json";
import romanticBloom from "@/assets/romantic-bloom.webp.asset.json";
import africanHeritage from "@/assets/african-heritage.webp.asset.json";
import cinematicCover from "@/assets/cinematic-cover.webp.asset.json";
import jardinCover from "@/assets/jardin-cover.webp.asset.json";
import jardinPetals from "@/assets/jardin-petals.webp.asset.json";
import atelierCover from "@/assets/atelier-cover.jpg";
import kraftCover from "@/assets/kraft-cover.jpg";
import polaroidCover from "@/assets/polaroid-cover.jpg";
import type { ThemeId } from "@/lib/invitation";

/** Decorative AI-generated artwork per Premium theme (backgrounds only — text stays HTML). */
export const THEME_ART: Partial<Record<ThemeId, string>> = {
  royal: royalGold.url,
  romantique: romanticBloom.url,
  afrique: africanHeritage.url,
  jardin: jardinCover.url,
  atelier: atelierCover,
  kraft: kraftCover,
  polaroid: polaroidCover,
};

export const CINEMATIC_COVER = cinematicCover.url;

/** Fond doux « pétales » du modèle Jardin de Verre — Rose (écran d'entrée et page ouverte). */
export const JARDIN_PETALS = jardinPetals.url;
