import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Camera, Gift, Heart, MailOpen, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO, formatDate } from "@/lib/invitation";
import satin from "@/assets/demo/pearl-satin.jpg";
import paper from "@/assets/demo/pearl-paper.jpg";
import clasp from "@/assets/demo/pearl-clasp.png";
import music from "@/assets/gymnopedie-cc0.mp3.asset.json";

export function PearlDemo() {
  const [started, setStarted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [photo, setPhoto] = useState<string>();
  const upload = useRef<HTMLInputElement>(null);
  const ended = elapsed >= 26;
  const phase = !started ? "closed" : elapsed < 8 ? "opening" : elapsed < 17 ? "photo" : elapsed < 22 ? "invitation" : "gifts";
  const [muted, setMuted] = useState(true);
  const audio = useRef<HTMLAudioElement>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!started || paused || ended) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;
      setElapsed(value => Math.min(26, value + delta));
    }, 100);
    return () => window.clearInterval(timer);
  }, [started, paused, ended]);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  function begin() { setElapsed(0); setPaused(false); setStarted(true); }

  function replay() {
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
    setMuted(true);
    setStarted(false);
    setElapsed(0);
    setPaused(false);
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
    <div ref={top} className="pearl-demo" data-phase={phase} data-playing={started} data-paused={paused}>
      <header className="pearl-toolbar">
        <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Retour à l’accueil</Link></Button>
        <span className="hidden text-xs text-muted-foreground sm:block">Perles &amp; Or · Démonstration</span>
        <div className="flex items-center gap-1">
          {started && !ended && <Button variant="ghost" size="icon" onClick={() => setPaused(value => !value)} aria-label={paused ? "Reprendre l’animation" : "Mettre en pause"} title={paused ? "Reprendre l’animation" : "Mettre en pause"}>{paused ? <Play /> : <Pause />}</Button>}
          <Button variant="ghost" size="icon" onClick={toggleMusic} aria-label={muted ? "Activer la musique" : "Couper la musique"} title={muted ? "Activer la musique" : "Couper la musique"}>{muted ? <VolumeX /> : <Volume2 />}</Button>
          <Button variant="ghost" size="sm" onClick={replay}><RotateCcw />Revoir</Button>
        </div>
      </header>
      <audio ref={audio} src={music.url} loop preload="none" />
      <main className="pearl-cinema" aria-label="Démonstration animée Perles et Or">
        <section className={`pearl-entry pearl-scene ${phase === "closed" || phase === "opening" ? "pearl-active" : ""}`} aria-hidden={phase !== "closed" && phase !== "opening"}>
          <img src={satin} alt="Satin ivoire, perles et alliances dorées" width={768} height={1376} className="pearl-backdrop" />
          <div className="pearl-entry-label"><span>Démonstration</span><h1>Perles &amp; Or</h1></div>
          <div className={`pearl-envelope ${started ? "pearl-opening" : ""}`}>
            <div className="pearl-envelope-back" />
            <div className="pearl-letter"><span className="pearl-letter-line">Vous avez reçu</span><span className="pearl-letter-line">une invitation</span><span className="pearl-letter-line">spéciale</span><Heart className="mx-auto mt-3 size-5" /></div>
            <div className="pearl-envelope-front" />
            <div className="pearl-flap"><div className="pearl-ribbon" /></div>
            <Button className="pearl-seal" onClick={begin} disabled={started} tabIndex={started ? -1 : 0} aria-label="Ouvrir l’enveloppe"><img src={clasp} alt="" width={672} height={992} /></Button>
            <div className="pearl-sparkles" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} />)}</div>
          </div>
          <div className="pearl-entry-action">
            <p className="font-parisienne text-3xl">Une belle histoire commence…</p>
            <Button variant="outline" className="pearl-open-button mt-5" onClick={begin} disabled={started} tabIndex={started ? -1 : 0}><MailOpen />Ouvrir l’invitation</Button>
            <div className="mt-3"><Button variant="ghost" className="pearl-detail-button" onClick={() => upload.current?.click()} disabled={started} tabIndex={started ? -1 : 0}><Camera />{photo ? "Changer ma photo" : "Ajouter ma photo"}</Button></div>
          </div>
        </section>
        <section className={`pearl-scene pearl-photo-scene ${phase === "photo" ? "pearl-active" : ""}`} aria-hidden={phase !== "photo"}>
          <img src={photo || satin} alt={photo ? "Votre photo" : "Alliances et perles sur satin ivoire"} width={768} height={1376} className="pearl-photo-image" />
          {!photo && <div className="pearl-photo-caption"><Heart strokeWidth={1} /><p className="pearl-names">Awa <span>&amp;</span> Kouadio</p></div>}
        </section>
          <section className={`pearl-page pearl-cover pearl-scene ${phase === "invitation" ? "pearl-active" : ""}`} aria-hidden={phase !== "invitation"}>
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
            </div>
          </section>
          <section className={`pearl-page pearl-ending pearl-scene ${phase === "gifts" ? "pearl-active" : ""}`} aria-hidden={phase !== "gifts"}>
            <img src={paper} alt="" width={768} height={1376} className="pearl-backdrop" />
            <div className="pearl-page-content">
              <Gift className="mx-auto size-9" strokeWidth={1} />
              <h2 className="pearl-section-title">Le plus beau cadeau</h2>
              <p className="pearl-message">Votre présence à nos côtés.</p>
              <div className="pearl-gift-list"><p><Gift strokeWidth={1} />Une attention pour notre nouveau foyer</p><p><Heart strokeWidth={1} />Un souvenir à partager ensemble</p></div>
              <div className="pearl-rule" />
              <p className="font-parisienne text-4xl">À très bientôt</p>
              <div className={`pearl-end-actions mt-10 flex flex-col items-center gap-3 ${ended ? "pearl-ended" : ""}`}>
                <Button variant="outline" className="pearl-open-button" onClick={replay} tabIndex={ended ? 0 : -1}><RotateCcw />Revoir la démonstration</Button>
                <Button asChild variant="ghost" className="pearl-detail-button"><Link to="/" tabIndex={ended ? 0 : -1}><ArrowLeft />Retour à l’accueil</Link></Button>
              </div>
            </div>
          </section>
      </main>
      <input ref={upload} type="file" accept="image/*" className="hidden" aria-label="Photo de la démonstration" onChange={event => { const file = event.target.files?.[0]; if (file && file.type.startsWith("image/")) setPhoto(URL.createObjectURL(file)); event.target.value = ""; }} />
      {ended && <section className="pearl-story pearl-page pearl-details"><img src={paper} alt="" loading="lazy" width={768} height={1376} className="pearl-backdrop" /><div className="pearl-page-content"><p className="pearl-eyebrow">Chaque instant, ensemble</p><h2 className="pearl-section-title">Le grand jour</h2><ol className="pearl-program">{DEMO.program.map(step => <li key={step.time}><time>{step.time.replace(":", " h ")}</time><span>{step.label}</span></li>)}</ol><div className="pearl-rule" /><p className="pearl-eyebrow">Dress code</p><p className="mt-3 font-serif text-xl">{DEMO.dress}</p></div></section>}
    </div>
  );
}