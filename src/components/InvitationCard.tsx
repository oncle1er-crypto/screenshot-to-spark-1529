import { ambianceProps } from "@/lib/ambiance";
import { formatDate, isPremiumTheme, type Invitation } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";

export function InvitationCard({ inv, className = "" }: { inv: Invitation; className?: string }) {
  const art = inv.cover || THEME_ART[inv.theme];
  const premium = isPremiumTheme(inv.theme);
  const amb = ambianceProps(inv.ambiance);
  if (inv.theme === "polaroid") return <PolaroidCard inv={inv} className={className} />;
  return (
    <div className={`theme-${inv.theme} ${amb.className} ${className}`} style={amb.style}>
      <div className="inv inv-pattern relative aspect-[3/4.2] w-full overflow-hidden rounded-sm shadow-luxe">
        {art && <img src={art} alt="" loading="lazy" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />}
        {inv.cover && <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, color-mix(in oklab, var(--inv-bg) 78%, transparent) 30%, color-mix(in oklab, var(--inv-bg) 35%, transparent) 100%)" }} />}
        <div style={inv.cover ? { background: "color-mix(in oklab, var(--inv-bg) 82%, transparent)", color: "var(--inv-fg)", backdropFilter: "blur(3px)" } : undefined} className="inv-border relative m-[6%] flex h-[88%] flex-col items-center justify-between border p-[7%] text-center">
          <p className="inv-accent text-[0.6rem] uppercase tracking-[0.35em]">{inv.type}</p>
          <div className="space-y-3">
            <p className="text-xs opacity-80">{inv.hosts}</p>
            <h3 className={premium ? (inv.theme === "jardin" ? "font-lora text-4xl leading-tight sm:text-5xl" : "font-script text-5xl leading-tight sm:text-6xl") : "font-display text-4xl leading-none italic sm:text-5xl"}>
              {inv.title || "Votre titre"}
            </h3>
            <div className="inv-accent mx-auto text-lg">✦</div>
            <p className="mx-auto max-w-[22ch] text-xs leading-relaxed opacity-85">{inv.message}</p>
          </div>
          <div className="space-y-1">
            <p className="font-display text-lg capitalize">{formatDate(inv.date)}</p>
            <p className="inv-accent text-xs tracking-widest">{inv.time && `${inv.time.replace(":", "H")}`}</p>
            <p className="text-xs font-semibold">{inv.place}</p>
            <p className="text-[0.65rem] opacity-70">{inv.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Instant Polaroid : papier déchiré, photo encadrée sur fond flouté, ombre portée. */
export function PolaroidCard({ inv, className = "", stage }: { inv: Invitation; className?: string; stage?: "closed" | "opening" }) {
  const amb = ambianceProps(inv.ambiance);
  const photo = (inv.photos ?? []).find((p) => p.trim()) || THEME_ART.polaroid;
  return (
    <div className={`theme-polaroid ${amb.className} ${className}`} style={amb.style}>
      <div className="inv relative aspect-[3/4.2] w-full overflow-hidden rounded-sm shadow-luxe">
        {photo && <div className="polaroid-blur" style={{ backgroundImage: `url("${photo}")` }} aria-hidden />}
        <div className="torn-paper inv relative mx-[6%] my-[7%] flex h-[86%] flex-col items-center justify-between px-[7%] py-[8%] text-center">
          <p className="inv-accent text-[0.6rem] uppercase tracking-[0.35em]">{inv.type}</p>
          <figure className={`polaroid-frame w-[62%] rotate-[-3deg] ${stage === "opening" ? "polaroid-eject" : ""}`}>
            {photo && <img src={photo} alt={(inv.photos ?? []).length ? "Photo des hôtes" : ""} loading="lazy" className={`aspect-square w-full object-cover ${stage === "opening" ? "polaroid-develop" : stage === "closed" ? "polaroid-undeveloped" : ""}`} />}
            <figcaption className="font-caveat absolute inset-x-0 bottom-1.5 text-xl leading-none" style={{ color: "var(--inv-fg)" }}>{inv.title || "Votre titre"}</figcaption>
          </figure>
          <div className="space-y-1">
            <p className="text-xs opacity-80">{inv.hosts}</p>
            <p className="font-display text-base capitalize">{formatDate(inv.date)}</p>
            <p className="inv-accent text-xs tracking-widest">{inv.time && inv.time.replace(":", "H")}{inv.place && ` · ${inv.place}`}</p>
            <p className="text-[0.65rem] opacity-70">{inv.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
