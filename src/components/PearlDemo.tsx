import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, Gift, Heart, MailOpen, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO, formatDate } from "@/lib/invitation";
import satin from "@/assets/demo/pearl-satin.jpg";
import paper from "@/assets/demo/pearl-paper.jpg";
import music from "@/assets/gymnopedie-cc0.mp3.asset.json";

export function PearlDemo() {
  const [phase, setPhase] = useState<"closed" | "opening" | "invitation">("closed");
  const [muted, setMuted] = useState(true);
  const audio = useRef<HTMLAudioElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLElement>(null);

  useEffect(() => {
    if (phase !== "opening") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setPhase("invitation"), reduced ? 50 : 3400);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function replay() {
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
    setMuted(true);
    setPhase("closed");
    top.current?.scrollIntoView({ behavior: "instant" });
  }

  async function toggleMusic() {
    const player = audio.current;
    if (!player) return;
    if (!muted) { player.pause(); setMuted(true); return; }
    player.volume = 0.25;
    try { await player.play(); setMuted(false); } catch { setMuted(true); }
  }

  return (
    <div ref={top} className="pearl-demo" data-phase={phase}>
      <header className="pearl-toolbar">
        <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Retour à l’accueil</Link></Button>
        <span className="hidden text-xs text-muted-foreground sm:block">Perles &amp; Or · Démonstration</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggleMusic} aria-label={muted ? "Activer la musique" : "Couper la musique"} title={muted ? "Activer la musique" : "Couper la musique"}>{muted ? <VolumeX /> : <Volume2 />}</Button>
          <Button variant="ghost" size="sm" onClick={replay}><RotateCcw />Revoir</Button>
        </div>
      </header>
      <audio ref={audio} src={music.url} loop preload="none" />
      {phase !== "invitation" ? (
        <main className="pearl-entry" aria-busy={phase === "opening"}>
          <img src={satin} alt="Satin ivoire, perles et alliances dorées" width={768} height={1376} className="pearl-backdrop" />
          <div className="pearl-entry-label"><span>Démonstration</span><h1>Perles &amp; Or</h1></div>
          <div className={`pearl-envelope ${phase === "opening" ? "pearl-opening" : ""}`}>
            <div className="pearl-envelope-back" />
            <div className="pearl-letter"><span className="font-parisienne">Vous avez reçu<br />une invitation<br />spéciale</span><Heart className="mx-auto mt-3 size-5" /></div>
            <div className="pearl-envelope-front" />
            <div className="pearl-flap" />
            <div className="pearl-ribbon" />
            <Button className="pearl-seal" onClick={() => setPhase("opening")} disabled={phase === "opening"} aria-label="Ouvrir l’enveloppe"><span aria-hidden="true">A &amp; K</span></Button>
          </div>
          <div className="pearl-entry-action">
            <p className="font-parisienne text-3xl">Une belle histoire commence…</p>
            <Button variant="outline" className="pearl-open-button mt-5" onClick={() => setPhase("opening")} disabled={phase === "opening"}><MailOpen />{phase === "opening" ? "L’enveloppe s’ouvre…" : "Ouvrir l’invitation"}</Button>
          </div>
        </main>
      ) : (
        <main className="pearl-story animate-reveal">
          <section className="pearl-page pearl-cover">
            <img src={paper} alt="Papier ivoire bordé d’or et de perles" width={768} height={1376} className="pearl-backdrop" />
            <div className="pearl-page-content">
              <p className="pearl-eyebrow">Nous nous marions</p>
              <Heart className="mx-auto mt-5 size-6" strokeWidth={1} />
              <h1 className="pearl-names">Awa <span>&amp;</span> Kouadio</h1>
              <p className="pearl-message">{DEMO.hosts}</p>
              <p className="pearl-message">{DEMO.message}</p>
              <div className="pearl-rule" />
              <p className="pearl-date">{formatDate(DEMO.date)}</p>
              <p className="mt-3 text-lg">à {DEMO.time.replace(":", " h ")}</p>
              <p className="mt-6 font-serif text-2xl">{DEMO.place}</p>
              <p className="mt-2 text-sm leading-relaxed">{DEMO.address}</p>
              <Button variant="ghost" className="pearl-detail-button mt-8" onClick={() => details.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}><ArrowDown />Le grand jour</Button>
            </div>
          </section>
          <section ref={details} className="pearl-page pearl-details">
            <img src={paper} alt="" loading="lazy" width={768} height={1376} className="pearl-backdrop" />
            <div className="pearl-page-content">
              <p className="pearl-eyebrow">Chaque instant, ensemble</p>
              <h2 className="pearl-section-title">Le grand jour</h2>
              <ol className="pearl-program">{DEMO.program.map(step => <li key={step.time}><time>{step.time.replace(":", " h ")}</time><span>{step.label}</span></li>)}</ol>
              <div className="pearl-rule" />
              <p className="pearl-eyebrow">Dress code</p>
              <p className="mt-3 font-serif text-xl">{DEMO.dress}</p>
            </div>
          </section>
          <section className="pearl-page pearl-ending">
            <img src={satin} alt="" loading="lazy" width={768} height={1376} className="pearl-backdrop" />
            <div className="pearl-page-content">
              <Gift className="mx-auto size-9" strokeWidth={1} />
              <h2 className="pearl-section-title">Le plus beau cadeau</h2>
              <p className="pearl-message">Votre présence à nos côtés.</p>
              <div className="pearl-rule" />
              <p className="font-parisienne text-4xl">À très bientôt</p>
              <div className="mt-10 flex flex-col items-center gap-3">
                <Button variant="outline" className="pearl-open-button" onClick={replay}><RotateCcw />Revoir la démonstration</Button>
                <Button asChild variant="ghost" className="pearl-detail-button"><Link to="/"><ArrowLeft />Retour à l’accueil</Link></Button>
              </div>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}