import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { DEMO, THEMES } from "@/lib/invitation";
import type { ThemeId } from "@/lib/invitation";
import { Button } from "@/components/ui/button";
import { ModelPreview } from "@/components/ModelPreview";
import { TEMPLATE_BY_ID, demoForTemplate } from "@/lib/templates";

const { id: _demoId, music: _demoMusic, ...previewInvitation } = DEMO;
const CAROUSEL_MODELS: { theme: ThemeId; tpl?: string }[] = [
  { theme: "royal", tpl: "emeraude" },
  { theme: "romantique", tpl: "sauge" },
  { theme: "afrique", tpl: "wax" },
  { theme: "romantique", tpl: "anges" },
  { theme: "atelier" },
  { theme: "polaroid" },
];
const CAROUSEL_THEMES = CAROUSEL_MODELS.flatMap((model) => {
  const theme = THEMES.find((theme) => theme.id === model.theme);
  if (!theme) return [];
  const template = model.tpl ? TEMPLATE_BY_ID[model.tpl] : undefined;
  return [{ ...theme, name: template?.name ?? theme.name, template }];
});

/** Compact 3D cover-flow of invitation universes. */
export function ModelCarousel({ onOpen }: { onOpen: (id: ThemeId, tpl?: string) => void }) {
  const n = CAROUSEL_THEMES.length;
  const [active, setActive] = useState(Math.min(1, n - 1));  const touch = useRef<number | null>(null);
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
        {CAROUSEL_THEMES.map((t, i) => {
          let off = i - active;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          const abs = Math.abs(off);
          const hidden = abs > 2;
          const center = off === 0;
          const x = off === 0 ? 0 : Math.sign(off) * (150 + (abs - 1) * 85);
          const transform = `translate(-50%, -50%) translateX(${x}px) translateZ(${-abs * 120}px) rotateY(${center ? 0 : -Math.sign(off) * 38}deg) scale(${center ? 1 : Math.max(0.55, 0.85 - (abs - 1) * 0.07)})`;
          return (
            <Button
              variant="ghost"
              key={t.id}
              type="button"
              aria-label={center ? `Voir la fiche du modèle ${t.name}` : `Afficher le modèle ${t.name}`}
              onClick={() => (center ? onOpen(t.id, t.template?.id) : go(i))}
              tabIndex={center ? 0 : -1}
              className={`model-carousel-card theme-${t.id} absolute left-1/2 top-1/2 block h-auto aspect-[9/16] w-[220px] overflow-hidden rounded-2xl p-0 text-left whitespace-normal transition-all duration-500 ease-out motion-reduce:transition-none md:w-[260px] ${center ? "shadow-luxe" : "shadow-md"}`}
              style={{ transform, zIndex: 50 - abs, opacity: hidden ? 0 : center ? 1 : abs === 1 ? 0.85 : 0.45, pointerEvents: hidden ? "none" : "auto" }}
            >
              <div className="model-carousel-scroll" aria-hidden="true">
                <ModelPreview inv={{ ...previewInvitation, ...demoForTemplate(t.template), theme: t.id, tpl: t.template?.id, ambiance: t.template?.ambiance, cover: undefined, photos: [] }} />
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
        {CAROUSEL_THEMES.map((t, i) => (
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
