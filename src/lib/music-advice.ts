// Client-safe types and helpers for the AI music advisor.
export type MusicAdvice = {
  style: string;
  why: string;
  examples: string[];
  searchTerms: string[];
};

export const MOODS = [
  "Romantique & émouvant",
  "Chic & feutré",
  "Traditionnel & noble",
  "Festif & chaleureux",
] as const;

export function youtubeSearchUrl(term: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}`;
}

/** Validates and trims advisor input; returns null when unusable. */
export function cleanAdvisorInput(input: { eventType?: unknown; mood?: unknown }) {
  const eventType = typeof input.eventType === "string" ? input.eventType.trim().slice(0, 60) : "";
  const mood = typeof input.mood === "string" ? input.mood.trim().slice(0, 200) : "";
  if (!eventType || !mood) return null;
  return { eventType, mood };
}
