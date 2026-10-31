import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { DEMO, THEMES } from "@/lib/invitation";
import type { ThemeId } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";
import { Button } from "@/components/ui/button";

/** Compact 3D cover-flow of invitation universes. */
export function ModelCarousel({ onOpen }: { onOpen: (id: ThemeId) => void }) {
  const n = THEMES.length;
  const [active, setActive] = useState(Math.min(1, n - 1));
  const touch = useRef<number | null>(null);
  const go = (i: number) => setActive(((i % n) + n) % n);

  return (
    <div>
      <div
        className="relative mx-auto h-[460px] max-w-6xl select-none overflow-hidden md:h-[520px]"
        style={{ perspective: "1400px" }}
        onTouchStart={(e) => (touch.current = (e.touches[0]?.clientX ?? 0))}
        onTouchEnd={(e) => {
          if (touch.current == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? 0) - touch.current;
          if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1);
          if (e.key === "ArrowLeft") go(active - 1);
        }}
      >
        {THEMES.map((t, i) => {
          let off = i - active;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          const abs = Math.abs(off);
          const hidden = abs > 2;
          const center = off === 0;
          const x = off === 0 ? 0 : Math.sign(off) * (150 + (abs - 1) * 85);
          const transform = `translate(-50%, -50%) translateX(${x}px) translateZ(${-abs * 120}px) rotateY(${center ? 0 : -Math.sign(off) * 38}deg) scale(${center ? 1 : Math.max(0.55, 0.85 - (abs - 1) * 0.07)})`;
          const art = THEME_ART[t.id];
          return (
            <Button
              variant="ghost"
              key={t.id}
              type="button"
              aria-label={center ? `Voir la fiche du modèle ${t.name}` : `Afficher le modèle ${t.name}`}
              onClick={() => (center ? onOpen(t.id) : go(i))}
              tabIndex={center ? 0 : -1}
              className={`model-carousel-card theme-${t.id} absolute left-1/2 top-1/2 block h-auto aspect-[9/16] w-[220px] overflow-hidden rounded-2xl p-0 text-left whitespace-normal transition-all duration-500 ease-out motion-reduce:transition-none md:w-[260px] ${center ? "shadow-luxe" : "shadow-md"}`}
              style={{ transform, zIndex: 50 - abs, opacity: hidden ? 0 : center ? 1 : abs === 1 ? 0.85 : 0.45, pointerEvents: hidden ? "none" : "auto" }}
            >
              <div className="model-carousel-scroll" aria-hidden="true">
                <div className="model-carousel-page">
                  {art ? (
                    <img src={art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="inv inv-pattern absolute inset-0" />
                  )}
                  <div className="inv inv-border absolute inset-3 flex flex-col items-center justify-center rounded-xl border bg-transparent text-center">
                    <p className="inv-accent text-[0.55rem] uppercase">{t.id === "corporate" ? "Gala" : "Mariage"}</p>
                    <p className="mt-2 font-script text-3xl leading-tight">Awa &amp; Kouadio</p>
                    <p className="mt-2 font-display text-[0.65rem]">14 · 02 · 2027</p>
                  </div>
                </div>
                <div className="model-carousel-page inv inv-pattern px-6 text-center">
                  <div className="inv-border w-full border-y py-6">
                    <p className="inv-accent text-[0.6rem] uppercase">La célébration</p>
                    <p className="mt-4 font-script text-3xl">Awa &amp; Kouadio</p>
                    <p className="mt-4 text-xs leading-relaxed">{DEMO.message}</p>
                    <p className="mt-5 font-display text-sm">14 février 2027 · 16 h</p>
                    <p className="mt-4 font-serif text-xl">{DEMO.place}</p>
                    <p className="mt-2 text-[0.65rem] leading-relaxed">{DEMO.address}</p>
                  </div>
                </div>
                <div className="model-carousel-page inv inv-pattern px-6 text-center">
                  <div className="w-full">
                    <p className="inv-accent font-script text-3xl">Programme</p>
                    <div className="mt-5 space-y-4">
                      {DEMO.program.map((step) => (
                        <div key={step.time} className="inv-border border-b pb-3">
                          <p className="font-display text-sm">{step.time}</p>
                          <p className="mt-1 text-[0.65rem] leading-relaxed">{step.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="model-carousel-page inv inv-pattern px-6 text-center">
                  <div>
                    <p className="inv-accent font-script text-3xl">À très bientôt</p>
                    <p className="mt-5 text-xs leading-relaxed">Votre présence est notre plus beau cadeau.</p>
                    <div className="inv-border mt-6 border-y py-5">
                      <p className="text-[0.65rem] uppercase">Confirmation de présence</p>
                      <p className="mt-3 font-script text-2xl">Awa &amp; Kouadio</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-foreground/55 px-3 py-2 text-xs text-background backdrop-blur-sm">
                {t.name} · {t.tier === "premium" ? "Premium" : "Standard"}
              </div>
            </Button>
          );
        })}
        <Button variant="secondary" size="icon" type="button" aria-label="Modèle précédent" onClick={() => go(active - 1)} className="absolute left-2 top-1/2 z-[60] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-card text-xl shadow-md transition hover:scale-110">‹</Button>
        <Button variant="secondary" size="icon" type="button" aria-label="Modèle suivant" onClick={() => go(active + 1)} className="absolute right-2 top-1/2 z-[60] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-card text-xl shadow-md transition hover:scale-110">›</Button>
      </div>
      <div className="mt-4 flex justify-center gap-1.5">
        {THEMES.map((t, i) => (
          <Button variant="ghost" key={t.id} type="button" aria-label={`Aller au modèle ${t.name}`} aria-pressed={i === active} onClick={() => go(i)} className={`h-2 rounded-full p-0 transition-all ${i === active ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"}`} />
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link to="/modeles" className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-luxe transition hover:scale-105">
          Parcourir tous les modèles <span aria-hidden>›</span>
        </Link>
        <p className="mt-3 text-sm text-muted-foreground">D'autres beaux modèles vous attendent</p>
      </div>
    </div>
  );
}
