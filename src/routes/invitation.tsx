import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { InvitationCard } from "@/components/InvitationCard";
import { DEMO, decodeInvitation } from "@/lib/invitation";

export const Route = createFileRoute("/invitation")({
  validateSearch: (s: Record<string, unknown>): { d?: string | undefined; n?: string | undefined } => ({
    d: typeof s["d"] === "string" ? s["d"] : undefined,
    n: typeof s["n"] === "string" ? s["n"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Vous êtes invité — ECF Invitations IA" },
      { name: "description", content: "Ouvrez votre invitation personnelle." },
      { property: "og:title", content: "Vous êtes invité ✦" },
      { property: "og:description", content: "Une invitation vous attend. Touchez pour l'ouvrir." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InvitationPage,
});

function InvitationPage() {
  const { d, n } = Route.useSearch();
  const inv = (d && decodeInvitation(d)) || DEMO;
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");

  const open = () => {
    setStage("opening");
    setTimeout(() => setStage("open"), 1700);
  };

  return (
    <div className={`theme-${inv.theme} min-h-screen`}>
      <div className="inv flex min-h-screen flex-col items-center justify-center px-5 py-10">
        {stage !== "open" ? (
          <div className="flex flex-col items-center gap-10">
            <div className="relative w-[300px] sm:w-[360px]" style={{ perspective: "1200px" }}>
              <div className="inv-env relative aspect-[4/3] rounded-sm shadow-luxe">
                <div className="absolute inset-x-4 top-4 h-[85%] overflow-hidden rounded-sm"
                  style={stage === "opening" ? { animation: "cardOut 1s 0.6s cubic-bezier(.2,.7,.2,1) both" } : undefined}>
                  <div className="inv h-full border inv-border" />
                </div>
                <div className="inv-env absolute inset-0 rounded-sm" style={{ clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)" }} />
                <div className="absolute inset-x-0 top-0 h-[58%] origin-top"
                  style={{ transformStyle: "preserve-3d", ...(stage === "opening" ? { animation: "flap 0.7s ease-in both" } : {}) }}>
                  <div className="inv-env h-full brightness-90" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
                </div>
                <div className="absolute inset-x-0 bottom-6 text-center">
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] opacity-70">Pour</p>
                  <p className="font-display text-2xl italic">{n || "Vous"}</p>
                </div>
              </div>
            </div>
            <button onClick={open} disabled={stage === "opening"}
              className="inv-border rounded-full border px-8 py-3 text-sm tracking-widest uppercase transition hover:opacity-80">
              Ouvrir mon invitation
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md animate-reveal space-y-6 text-center">
            {n && <p className="font-display text-xl italic">Cher(e) {n},</p>}
            <InvitationCard inv={inv} />
            {inv.dress && <p className="text-sm"><span className="inv-accent">Dress code · </span>{inv.dress}</p>}
            <a className="inv-border inline-block rounded-full border px-6 py-2.5 text-sm"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${inv.place} ${inv.address}`)}`} target="_blank" rel="noreferrer">
              Voir l'itinéraire
            </a>
            <p className="pt-6 text-xs opacity-60">
              Créé avec <Link to="/" className="underline">ECF Invitations IA</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
