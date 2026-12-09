import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { InvitationCard, PolaroidCard } from "@/components/InvitationCard";
import { ambianceProps } from "@/lib/ambiance";
import {
  ActionsBlock, CeremonyBlock, CountdownBlock, GalleryBlock, GiftBlock,
  MonthCalendarBlock, ProgramBlock, ReceptionBlock, RsvpBlock, GuestbookBlock,
} from "@/components/InvitationExtras";
import { MusicPlayer } from "@/components/MusicPlayer";
import { VideoBackdrop } from "@/components/VideoBackdrop";
import { decodeInvitation, formatDate, isHidden, isPremiumTheme, visibleInvitation, type Invitation } from "@/lib/invitation";
import { CINEMATIC_COVER, JARDIN_PETALS, THEME_ART } from "@/lib/theme-assets";
import { templateArt, TEMPLATE_BY_ID } from "@/lib/templates";
import { BaptismAura } from "@/components/BaptismAura";
import { ElitePlayer, eliteDataFrom } from "@/components/ElitePlayer";
import { ELITE_BY_ID } from "@/lib/elite";
import { getGuestResponse } from "@/lib/responses.functions";
import { GuestResponseContext, useGuestResponse } from "@/components/GuestResponseProvider";

export const Route = createFileRoute("/invitation")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { d?: string | undefined; n?: string | undefined; g?: string | undefined } => ({
    d: typeof s["d"] === "string" ? s["d"] : undefined,
    n: typeof s["n"] === "string" ? s["n"] : undefined,
    g: typeof s["g"] === "string" && /^[a-f0-9]{64}$/.test(s["g"]) ? s["g"] : undefined,
  }),
  loaderDeps: ({ search }) => ({ d: search.d, g: search.g }),
  loader: async ({ deps }) => {
    const inv = deps.d ? decodeInvitation(deps.d) : null;
    return deps.g && inv?.id ? getGuestResponse({ data: { id: inv.id, token: deps.g } }) : null;
  },
  head: () => ({
    meta: [
      { title: "Vous êtes invité — ECF Invitations IA" },
      { name: "description", content: "Ouvrez votre invitation personnelle." },
      { property: "og:title", content: "Vous êtes invité ✦" },
      { property: "og:description", content: "Une invitation vous attend. Touchez pour l'ouvrir." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: PersonalizedInvitation,
});

function PersonalizedInvitation() {
  const response = Route.useLoaderData();
  const { n, g } = Route.useSearch();
  return <GuestResponseContext.Provider value={{ response, token: g, name: response?.name ?? n }}>{g && !response ? <p role="alert" className="bg-background p-4 text-center text-foreground">Ce lien personnel a expiré. Demandez un nouveau lien aux hôtes.</p> : <InvitationPage />}</GuestResponseContext.Provider>;
}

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

/**
 * Défilement automatique cinématique après l'ouverture : la page descend
 * doucement et les sections se révèlent au passage. La moindre interaction
 * (toucher, molette, clavier) rend immédiatement la main à l'invité.
 * Désactivé quand l'utilisateur préfère un mouvement réduit.
 */
type AutoScroll = { state: "running" | "paused" | "done"; resume: () => void };

function useAutoScroll(active: boolean): AutoScroll {
  const [state, setState] = useState<AutoScroll["state"]>("running");
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setState("done"); return; }
    if (state !== "running") return;
    let raf = 0;
    let running = true;
    let acc = 0;
    const halt = (next: "paused" | "done") => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      setState(next);
    };
    const pause = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.("[data-autoscroll-ui]")) return;
      halt("paused");
    };
    const timer = setTimeout(() => {
      const step = () => {
        if (!running) return;
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) { halt("done"); return; }
        acc += 0.8;
        const px = Math.floor(acc);
        if (px) { window.scrollBy(0, px); acc -= px; }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, 1200);
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, pause, { passive: true }));
    return () => {
      clearTimeout(timer);
      running = false;
      cancelAnimationFrame(raf);
      events.forEach((e) => window.removeEventListener(e, pause));
    };
  }, [active, state]);
  useEffect(() => { if (!active) setState("running"); }, [active]);
  return { state, resume: () => setState("running") };
}

function AutoScrollChip({ auto, className = "" }: { auto: AutoScroll; className?: string }) {
  if (auto.state === "done") return null;
  return (
    <button
      data-autoscroll-ui
      onClick={auto.state === "paused" ? auto.resume : undefined}
      className={`fixed bottom-4 left-4 z-50 rounded-full px-4 py-2.5 text-[0.7rem] backdrop-blur ${className}`}
    >
      {auto.state === "running" ? "▶ Défilement auto · touchez pour mettre en pause" : "⏸ En pause · toucher ici pour reprendre"}
    </button>
  );
}

/** Sépare « Awa & Kouadio » en deux prénoms pour la composition typographique. */
function splitNames(title: string): [string, string | null] {
  const parts = title.split(/&| et /i).map((s) => s.trim()).filter(Boolean);
  return [parts[0] ?? title, parts.length > 1 ? parts.slice(1).join(" ") : null];
}

/* ---------------- Jardin de Verre — Rose ---------------- */

function JardinNames({ title, className = "" }: { title: string; className?: string }) {
  const [a, b] = splitNames(title);
  return (
    <h1 className={`font-lora leading-tight ${className}`}>
      {a}
      {b && (
        <>
          <span className="inv-accent mx-2 font-parisienne text-[1.15em]">&</span>
          <span className="block sm:inline">{b}</span>
        </>
      )}
    </h1>
  );
}

function JardinEntry({
  inv, n, stage, onOpen,
}: {
  inv: Invitation; n: string | undefined; stage: "closed" | "opening"; onOpen: (withMusic: boolean) => void;
}) {
  const hasMusic = !!(inv.music?.enabled && inv.music.url.trim());
  const [withMusic, setWithMusic] = useState(hasMusic);
  return (
    <div className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden px-5 py-10 font-dm">
      {!inv.video && <img src={JARDIN_PETALS} alt="" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />}
      <div
        className={`glass-panel relative w-full max-w-sm px-8 py-12 text-center ${
          stage === "opening" ? "animate-entry-out" : "animate-rise"
        }`}
      >
        <div
          className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full text-lg"
          style={{ background: "var(--inv-accent)", color: "oklch(0.97 0.01 60)", boxShadow: "0 8px 20px -6px oklch(0.52 0.1 12 / 0.55)" }}
          aria-hidden
        >
          ❀
        </div>
        <JardinNames title={inv.title || "Votre titre"} className="text-4xl sm:text-5xl" />
        <div className="gold-hairline mx-auto my-5 w-24" />
        <p className="font-display text-lg capitalize">{formatDate(inv.date)}</p>
        <p className="mt-4 text-sm opacity-85">{inv.welcome || "Cordialement invité(e)"}</p>
        {n && <p className="mt-1 font-display text-base italic">Pour {n}</p>}
        {hasMusic && (
          <div className="mt-6 flex justify-center gap-2" role="group" aria-label="Préference musicale">
            {([true, false] as const).map((v) => (
              <button
                key={String(v)}
                onClick={() => setWithMusic(v)}
                aria-pressed={withMusic === v}
                className={`inv-border rounded-full border px-4 py-1.5 text-xs transition ${
                  withMusic === v ? "inv-accent border-current font-semibold" : "opacity-65"
                }`}
              >
                {v ? "♪ Avec musique" : "Sans musique"}
              </button>
            ))}
          </div>
        )}
        <button
          onClick={() => onOpen(withMusic)}
          disabled={stage === "opening"}
          className="mt-7 rounded-full px-8 py-3 text-sm font-medium tracking-wide text-white transition hover:opacity-90 disabled:opacity-60"
          style={{ background: "var(--inv-accent)" }}
        >
          Ouvrir notre invitation
        </button>
      </div>
    </div>
  );
}

function JardinPanel({ children }: { children: React.ReactNode }) {
  return (
    <Reveal>
      <div className="glass-panel px-6 py-8">{children}</div>
    </Reveal>
  );
}

function JardinOpen({ inv, n }: { inv: Invitation; n: string | undefined }) {
  const [a, b] = splitNames(inv.title);
  const art = templateArt(inv) ?? THEME_ART.jardin;
  return (
    <div className="relative w-full font-dm">
      {!inv.video && <img src={JARDIN_PETALS} alt="" loading="lazy" width={1024} height={1536} className="fixed inset-0 h-full w-full object-cover" />}
      <div className="relative mx-auto max-w-lg space-y-6 px-5 py-12 text-center">
        {/* 1. Couverture */}
        <Reveal>
          <section className="glass-panel overflow-hidden p-0">
            {art && (
              <div className="relative">
                <img src={art} alt="" width={1024} height={1536} className="aspect-[3/2.6] w-full object-cover object-top" />
              </div>
            )}
            <div className="space-y-3 px-6 py-8">
              <p className="inv-accent text-[0.6rem] uppercase tracking-[0.45em]">{inv.hosts}</p>
              <JardinNames title={inv.title || "Votre titre"} className="text-5xl" />
              <div className="gold-hairline mx-auto w-24" />
              <p className="font-display text-lg capitalize">{formatDate(inv.date)}</p>
              {inv.place && <p className="text-sm font-semibold">{inv.place}</p>}
              {n && <p className="pt-2 font-display text-base italic opacity-85">Cher(e) {n},</p>}
            </div>
          </section>
        </Reveal>

        {/* 2. La cérémonie */}
        <JardinPanel><CeremonyBlock inv={inv} dated={false} /></JardinPanel>

        {/* 3. Nos photographies */}
        {(inv.photos ?? []).some((p) => p.trim()) && <JardinPanel><GalleryBlock inv={inv} /></JardinPanel>}

        {/* 4. La réception */}
        {(inv.receptionPlace || inv.receptionAddress) && <JardinPanel><ReceptionBlock inv={inv} /></JardinPanel>}

        {/* 5. Le grand jour approche : compte à rebours + calendrier */}
        <JardinPanel>
          <CountdownBlock inv={inv} />
          <MonthCalendarBlock inv={inv} />
        </JardinPanel>

        {/* 6–7. Ajouter au calendrier & nous rejoindre */}
        <JardinPanel><ActionsBlock inv={inv} /></JardinPanel>

        {/* 8. Dress code */}
        {inv.dress && (
          <JardinPanel>
            <section className="space-y-3">
              <p className="inv-accent text-[0.65rem] uppercase tracking-[0.35em]">Dress code</p>
              <p className="font-display text-lg italic">{inv.dress}</p>
            </section>
          </JardinPanel>
        )}

        {/* 9. Programme */}
        {inv.program.some((s) => s.label) && <JardinPanel><ProgramBlock inv={inv} /></JardinPanel>}

        {/* 10. Confirmer sa présence */}
        {!isHidden(inv, "rsvp") && <JardinPanel><RsvpBlock inv={inv} /></JardinPanel>}
        {!isHidden(inv, "guestbook") && <JardinPanel><GuestbookBlock inv={inv} /></JardinPanel>}

        {/* Enveloppe digitale */}
        {inv.payments.some((p) => p.number) && <JardinPanel><GiftBlock inv={inv} /></JardinPanel>}

        {/* 12. Remerciement */}
        <Reveal>
          <section className="space-y-3 px-6 py-10">
            <p className="text-sm opacity-80">Avec tout notre amour,</p>
            <p className="font-parisienne text-4xl" style={{ color: "var(--inv-accent)" }}>
              {a}{b ? ` & ${b}` : ""}
            </p>
          </section>
        </Reveal>

        <p className="pb-8 text-xs opacity-60">
          Créé avec <Link to="/" className="underline">ECF Invitations IA</Link>
        </p>
      </div>
    </div>
  );
}

/* ---------------- Autres thèmes ---------------- */

function PremiumCover({ inv }: { inv: Invitation }) {
  const isWedding = inv.type.toLowerCase().includes("mariage");
  const paper = inv.theme === "atelier" || inv.theme === "kraft" || inv.theme === "polaroid";
  const cover = inv.cover || templateArt(inv) || (paper ? THEME_ART[inv.theme] : isWedding ? CINEMATIC_COVER : THEME_ART[inv.theme]);
  const photo = inv.cover ? (inv.photos ?? []).find((p) => p.trim()) : undefined;
  return (
    <section className={`relative flex min-h-[100svh] w-full flex-col items-center justify-end pb-16 text-center ${inv.theme === "kraft" ? "paper-unroll" : ""}`}>
      {cover && <img src={cover} alt="" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />}
      <div className={`${inv.cover ? "cover-scrim" : "cover-veil"} absolute inset-0`} />
      <div className={`${inv.cover ? "cover-float" : "cover-fg"} relative space-y-4 px-6`}>
        {photo && <img src={photo} alt="Photo des hôtes" width={160} height={160} className="mx-auto h-36 w-36 rounded-full border-4 object-cover shadow-luxe inv-border" />}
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

function JardinPage({
  inv, n, stage, onOpen, autoMusic,
}: {
  inv: Invitation;
  n: string | undefined;
  stage: "closed" | "opening" | "open";
  onOpen: (withMusic: boolean) => void;
  autoMusic: boolean;
}) {
  const auto = useAutoScroll(stage === "open");
  return (
    <div className={`theme-jardin inv min-h-screen ${inv.video ? "has-video" : ""} ${ambianceProps(inv.ambiance).className}`} style={ambianceProps(inv.ambiance).style}>
      {inv.video && <VideoBackdrop video={inv.video} />}
      {stage !== "open" ? (
        <JardinEntry inv={inv} n={n} stage={stage === "opening" ? "opening" : "closed"} onOpen={onOpen} />
      ) : (
        <JardinOpen inv={inv} n={n} />
      )}
      {stage === "open" && <AutoScrollChip auto={auto} className="glass-panel theme-jardin text-[var(--inv-accent)]" />}
      {stage !== "closed" && <MusicPlayer music={inv.music} autoStart={autoMusic} />}
    </div>
  );
}

function InvitationNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
      <h1 className="text-3xl">Invitation introuvable</h1>
      <p className="text-sm text-muted-foreground">Ce lien est incomplet ou n'est plus valide. Demandez aux hôtes de vous renvoyer l'invitation.</p>
      <Link to="/" className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">Accueil</Link>
    </div>
  );
}

function InvitationPage() {
  const { d } = Route.useSearch();
  const decoded = d ? decodeInvitation(d) : null;
  if (!decoded) return <InvitationNotFound />;
  return <InvitationView inv={visibleInvitation(decoded)} />;
}

function InvitationView({ inv }: { inv: Invitation }) {
  const { name: n } = useGuestResponse();
  const premium = isPremiumTheme(inv.theme);
  const jardin = inv.theme === "jardin";
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [autoMusic, setAutoMusic] = useState(false);
  const auto = useAutoScroll(stage === "open" && !jardin);

  // Bouton « retour » du téléphone : referme l'invitation au lieu de quitter la page.
  useEffect(() => {
    if (stage !== "open") return;
    window.history.pushState({ invOpen: true }, "");
    const onPop = () => setStage("closed");
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [stage]);

  const close = () => {
    if (window.history.state?.invOpen) window.history.back();
    else setStage("closed");
    window.scrollTo({ top: 0 });
  };

  // « ← Modifier » n'apparaît que pour l'auteur (brouillon local de la même invitation), jamais chez les invités.
  const [isOwner, setIsOwner] = useState(false);
  useEffect(() => {
    try { const d = JSON.parse(localStorage.getItem("ecf-draft") ?? "null"); setIsOwner(!!inv.id && !!d?.inv?.id && d.inv.id === inv.id); } catch { setIsOwner(false); }
  }, [inv.id]);

  const backButton = stage === "closed" ? (isOwner && (
    <Link to="/creer" aria-label="Revenir au formulaire de création"
      className="fixed left-3 top-3 z-50 rounded-full bg-black/45 px-4 py-2 text-xs text-white backdrop-blur transition hover:bg-black/65">
      ← Modifier
    </Link>
  )) : stage === "open" && (
    <button onClick={close} aria-label="Revenir à l'enveloppe"
      className="fixed left-3 top-3 z-50 rounded-full bg-black/45 px-4 py-2 text-xs text-white backdrop-blur transition hover:bg-black/65">
      ← Retour
    </button>
  );

  const open = () => {
    setAutoMusic(true);
    setStage("opening");
    setTimeout(() => setStage("open"), 4600);
  };

  const openJardin = (withMusic: boolean) => {
    if (withMusic) setAutoMusic(true);
    setStage("opening");
    setTimeout(() => setStage("open"), 1600);
  };

  const elite = inv.elite ? ELITE_BY_ID[inv.elite] : undefined;
  const motion = inv.tpl ? TEMPLATE_BY_ID[inv.tpl]?.motion : undefined;
  if (elite) {
    return <ElitePlayer model={elite} data={eliteDataFrom(inv)} inv={inv} topLeft={isOwner ? <Link to="/creer" className="elite-btn">← Modifier</Link> : <span />} />;
  }

  if (jardin) {
    return <>{motion && <BaptismAura motion={motion} />}{backButton}<JardinPage inv={inv} n={n} stage={stage} onOpen={openJardin} autoMusic={autoMusic} /></>;
  }

  return (
    <div className={`theme-${inv.theme} min-h-screen ${inv.video ? "has-video" : ""} ${ambianceProps(inv.ambiance).className}`} style={ambianceProps(inv.ambiance).style}>
      {inv.video && <VideoBackdrop video={inv.video} />}
      {motion && <BaptismAura motion={motion} />}
      {backButton}
      {stage === "open" && <AutoScrollChip auto={auto} className="inv inv-border border shadow-luxe" />}
      {stage !== "closed" && <MusicPlayer music={inv.music} autoStart={autoMusic} />}
      <div className={premium && stage === "open"
        ? `inv${inv.video ? " has-video" : ""} flex min-h-screen flex-col items-center`
        : `inv${inv.video ? " has-video" : ""} flex min-h-screen flex-col items-center justify-center px-5 py-10`}>
        {stage !== "open" && inv.theme === "polaroid" ? (
          <div className="flex w-full max-w-[340px] flex-col items-center gap-8 text-center">
            <p className="text-[0.65rem] uppercase tracking-[0.4em] opacity-70">{n ? `Pour ${n}` : "Un instant pour vous"}</p>
            <button type="button" onClick={open} disabled={stage === "opening"} aria-label="Développer la photo et ouvrir l'invitation" className="w-full">
              <PolaroidCard inv={inv} stage={stage === "opening" ? "opening" : "closed"} />
            </button>
            <button type="button" onClick={open} disabled={stage === "opening"}
              className="inv-border rounded-full border px-8 py-3 text-sm uppercase tracking-widest transition hover:opacity-80">
              {stage === "opening" ? "Développement…" : "Développer la photo"}
            </button>
          </div>
        ) : stage !== "open" ? (
          <div className={`flex flex-col items-center gap-12 ${stage === "opening" ? "is-opening" : ""}`}>
            <div className="flash" aria-hidden />
            <div className="env-stage w-[300px] sm:w-[360px]" style={{ perspective: "1200px" }}>
              <div className="env-glow" aria-hidden />
              {[[8,10,0],[92,20,.6],[15,85,1.2],[85,80,1.8],[50,-8,.9],[3,50,2.2],[97,55,1.5]].map(([l,t,dl],i) => (
                <span key={i} className="sparkle" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${dl}s` }} aria-hidden />
              ))}
              <div className="env-float">
                <div className="inv-env relative aspect-[4/3] rounded-sm shadow-luxe" style={{ transformStyle: "preserve-3d" }}>
                  {inv.fabric && <div className="absolute inset-0 rounded-sm bg-cover bg-center" style={{ backgroundImage: `url("${inv.fabric}")` }} aria-hidden />}
                  <div className="card-rise absolute inset-x-4 top-4 h-[85%] overflow-hidden rounded-sm">
                    <div className="inv flex h-full flex-col items-center justify-center border inv-border">
                      <p className="font-script text-2xl">{inv.title}</p>
                    </div>
                  </div>
                  <div className="inv-env absolute inset-0 z-[6] rounded-sm" style={{ clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)" }}>
                    <div className="absolute inset-x-0 bottom-6 text-center" style={{ color: "var(--inv-env-fg, inherit)" }}>
                      <p className="text-[0.6rem] uppercase tracking-[0.3em] opacity-70">Pour</p>
                      <p className="font-display text-2xl italic">{n || "Vous"}</p>
                    </div>
                  </div>
                  <div className="flap-3d absolute inset-x-0 top-0 z-[7] h-[58%] origin-top" style={{ transformStyle: "preserve-3d" }}>
                    <div className="inv-env h-full brightness-90" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", backfaceVisibility: "hidden" }} />
                    {inv.fabric && <div className="absolute inset-0 bg-cover bg-center" aria-hidden
                      style={{ backgroundImage: `url("${inv.fabric}")`, clipPath: "polygon(0 0, 100% 0, 50% 100%)", transform: "rotateX(180deg)", backfaceVisibility: "hidden" }} />}
                  </div>
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="burst z-[9]" aria-hidden
                      style={{ ["--a" as string]: `${i * 22.5}deg`, ["--d" as string]: `${120 + (i % 3) * 60}px` } as React.CSSProperties} />
                  ))}
                  <span className="ring z-[9]" aria-hidden />
                  <button onClick={open} disabled={stage === "opening"} aria-label="Briser le cachet et ouvrir"
                    className="wax-seal seal-hint seal-break absolute left-1/2 top-[42%] z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center font-script text-xl">
                    {premium ? initials(inv.title) : "✦"}
                  </button>
                </div>
              </div>
            </div>
            <button onClick={open} disabled={stage === "opening"}
              className="open-cta inv-border rounded-full border px-8 py-3 text-sm tracking-widest uppercase transition hover:opacity-80">
              Ouvrir mon invitation
            </button>
            <p className="open-cta -mt-8 text-[0.65rem] uppercase tracking-[0.3em] opacity-50">ou touchez le cachet</p>
          </div>
        ) : premium ? (
          <div className="w-full animate-reveal">
            {!inv.cover && ["atelier", "kraft", "afrique", "polaroid"].includes(inv.theme) ? <div className="mx-auto max-w-md px-5 pt-10"><InvitationCard inv={inv} /></div> : <PremiumCover inv={inv} />}
            <div className="mx-auto max-w-md space-y-8 px-5 py-14 text-center">
              <Reveal>
                {n && <p className="font-display text-xl italic">Cher(e) {n},</p>}
                <CeremonyBlock inv={inv} dated={false} />
                {inv.dress && <p className="mt-4 text-sm"><span className="inv-accent">Dress code · </span>{inv.dress}</p>}
              </Reveal>
              <Reveal><ReceptionBlock inv={inv} /></Reveal>
              <Reveal><GalleryBlock inv={inv} /></Reveal>
              <Reveal><CountdownBlock inv={inv} /></Reveal>
              <Reveal><ProgramBlock inv={inv} /></Reveal>
              <Reveal><ActionsBlock inv={inv} /></Reveal>
              <Reveal>
                {inv.theme !== "polaroid" && <div className="wax-seal mx-auto flex h-20 w-20 items-center justify-center font-script text-2xl">
                  {initials(inv.title)}
                </div>}
                <GiftBlock inv={inv} />
              </Reveal>
              {!isHidden(inv, "rsvp") && <Reveal><RsvpBlock inv={inv} /></Reveal>}
              {!isHidden(inv, "guestbook") && <Reveal><GuestbookBlock inv={inv} /></Reveal>}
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
            {!isHidden(inv, "rsvp") && <RsvpBlock inv={inv} />}
            {!isHidden(inv, "guestbook") && <GuestbookBlock inv={inv} />}
            <p className="pt-6 text-xs opacity-60">
              Créé avec <Link to="/" className="underline">ECF Invitations IA</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
