import { createFileRoute, notFound } from "@tanstack/react-router";
import { ElitePlayer } from "@/components/ElitePlayer";
import { ELITE_BY_ID, ELITE_DEFAULT, type EliteData } from "@/lib/elite";

const str = (v: unknown, f: string) => (typeof v === "string" && v.trim() ? v.slice(0, 80) : f);
/** Le second prénom est facultatif : un baptême n'affiche qu'un seul prénom. */
const opt = (v: unknown) => (typeof v === "string" ? v.slice(0, 80).trim() : "");

export const Route = createFileRoute("/elite_/$id")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): EliteData => ({
    a: str(s["a"], ELITE_DEFAULT.a), b: opt(s["b"]), date: str(s["date"], ELITE_DEFAULT.date), place: str(s["place"], ELITE_DEFAULT.place),
  }),
  loader: ({ params }) => { const m = ELITE_BY_ID[params.id]; if (!m) throw notFound(); return { name: m.name }; },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.name ?? "Modèle"} — Cinématique Élite | ECF` },
    { name: "description", content: "Aperçu cinématographique d'une invitation Élite : cachet, enveloppe, décor animé et calligraphie." },
    { property: "og:title", content: `${loaderData?.name ?? "Modèle"} — Invitation Élite` },
    { property: "og:description", content: "Une invitation animée comme un film, avec réponse en ligne." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Player,
});

function Player() {
  const { id } = Route.useParams();
  const data = Route.useSearch();
  return <ElitePlayer model={ELITE_BY_ID[id]!} data={data} />;
}
