import { createFileRoute } from "@tanstack/react-router";
import { PearlDemo } from "@/components/PearlDemo";

export const Route = createFileRoute("/demo")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Perles & Or — Démonstration | ECF Invitations IA" },
    { name: "description", content: "Découvrez un faire-part animé Perles & Or : ouverture de l’enveloppe ivoire et invitation de mariage élégante." },
    { property: "og:title", content: "Perles & Or — Démonstration ECF Invitations IA" },
    { property: "og:description", content: "Une enveloppe, des perles et une belle histoire : découvrez notre démonstration de faire-part animé." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PearlDemo,
});