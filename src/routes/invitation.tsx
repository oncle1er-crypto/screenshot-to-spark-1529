import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { InvitationCard } from "@/components/InvitationCard";
import { ActionsBlock, CountdownBlock, GiftBlock, ProgramBlock } from "@/components/InvitationExtras";
import { DEMO, decodeInvitation, formatDate, isPremiumTheme, type Invitation } from "@/lib/invitation";
import { CINEMATIC_COVER, THEME_ART } from "@/lib/theme-assets";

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

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${visible ? "is-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

function initials(title: string): string {
  const parts = title.split(/&| et /i).map((s) => s.trim()[0]).filter(Boolean);
  return parts.length ? parts.join("·").toUpperCase() : "✦";
}

function PremiumCover({ inv }: { inv: Invitation }) {
  const isWedding = inv.type.toLowerCase().includes("mariage");
  const cover = isWedding ? CINEMATIC_COVER : THEME_ART[inv.theme];
  return (
    <section className="relative flex min-h-[100svh] w-full flex-col items-center justify-end pb-16 text-center">
      {cover && <img src={cover} alt="" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />}
      <div className="cover-veil absolute inset-0" />
      <div className="cover-fg relative space-y-4 px-6">
        <p className="text-[0.65rem] uppercase tracking-[0.5em] text-accent">{inv.hosts}</p>
        <h1 className="font-script text-6xl leading-tight sm:text-7xl">{inv.title || "Votre titre"}</h1>
        <p className="font-display text-base tracking-[0.25em] uppercase">
          {formatDate(inv.date)} {inv.place && `· ${inv.place}`}
        </p>
        <p className="pt-8 text-[0.6rem] uppercase tracking-[0.4em] opacity-75">
          Découvrir
          <span className="mx-auto mt-3 block h-11 w-px bg-gradient-to-b from-accent to-transparent" />
        </p>
      </div>
    </section>
  );
}

function InvitationPage() {
  const { d, n } = Route.useSearch();
  const inv = (d && decodeInvitation(d)) || DEMO;
  const premium = isPremiumTheme(inv.theme);
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");

  const open = () => {
    setStage("opening");
    setTimeout(() => setStage("open"), 1700);
  };

  return (
    <div className={`theme-${inv.theme} min-h-screen`}>
      <div className={premium && stage === "open"
        ? "inv flex min-h-screen flex-col items-center"
        : "inv flex min-h-screen flex-col items-center justify-center px-5 py-10"}>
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
                {premium && stage === "closed" && (
                  <div className="wax-seal absolute left-1/2 top-[42%] z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center font-script text-xl">
                    {initials(inv.title)}
                  </div>
                )}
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
        ) : premium ? (
          <div className="w-full animate-reveal">
            <PremiumCover inv={inv} />
            <div className="mx-auto max-w-md space-y-8 px-5 py-14 text-center">
              <Reveal>
                {n && <p className="font-display text-xl italic">Cher(e) {n},</p>}
                <p className="mx-auto max-w-sm font-display text-xl italic leading-relaxed opacity-90">« {inv.message} »</p>
                {inv.dress && <p className="mt-4 text-sm"><span className="inv-accent">Dress code · </span>{inv.dress}</p>}
              </Reveal>
              <Reveal><InvitationCard inv={inv} /></Reveal>
              <Reveal><CountdownBlock inv={inv} /></Reveal>
              <Reveal><ProgramBlock inv={inv} /></Reveal>
              <Reveal><ActionsBlock inv={inv} /></Reveal>
              <Reveal>
                <div className="wax-seal mx-auto flex h-20 w-20 items-center justify-center font-script text-2xl">
                  {initials(inv.title)}
                </div>
                <GiftBlock inv={inv} />
              </Reveal>
              <p className="pt-6 text-xs opacity-60">
                Créé avec <Link to="/" className="underline">ECF Invitations IA</Link>
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md animate-reveal space-y-8 text-center">
            {n && <p className="font-display text-xl italic">Cher(e) {n},</p>}
            <InvitationCard inv={inv} />
            {inv.dress && <p className="text-sm"><span className="inv-accent">Dress code · </span>{inv.dress}</p>}
            <CountdownBlock inv={inv} />
            <ProgramBlock inv={inv} />
            <ActionsBlock inv={inv} />
            <GiftBlock inv={inv} />
            <p className="pt-6 text-xs opacity-60">
              Créé avec <Link to="/" className="underline">ECF Invitations IA</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
