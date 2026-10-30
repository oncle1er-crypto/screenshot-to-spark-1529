import { Link } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { monogram, type EliteData, type EliteModel } from "@/lib/elite";
import { formatDate, isHidden, type Invitation } from "@/lib/invitation";
import { GuestbookBlock, RsvpBlock } from "@/components/InvitationExtras";

/** Données réelles d'une invitation enregistrée pour le lecteur Élite. */
export function eliteDataFrom(inv: Invitation): EliteData {
  const [a, b] = inv.title.split(/\s*&\s*/);
  return { a: (a ?? inv.title).trim() || "—", b: (b ?? "").trim(), date: [formatDate(inv.date), inv.time && inv.time.replace(":", "h")].filter(Boolean).join(" · "), place: [inv.place, inv.address].filter(Boolean).join(" — ") };
}

type Phase = "closed" | "opening" | "scene" | "pages";

function Letters({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden className="elite-letter" style={{ animationDelay: `${delay + i * 0.06}s` }}>{ch === " " ? "\u00a0" : ch}</span>
      ))}
    </span>
  );
}

export function ElitePlayer({ model, data, inv, topLeft }: { model: EliteModel; data: EliteData; inv?: Invitation; topLeft?: React.ReactNode }) {
  const program = inv ? inv.program.filter((p) => p.label) : [{ time: "15:00", label: "Cérémonie" }, { time: "17:00", label: "Cocktail" }, { time: "20:00", label: "Dîner & soirée" }];
  const [phase, setPhase] = useState<Phase>("closed");
  const [run, setRun] = useState(0);
  const mono = monogram(data);

  useEffect(() => {
    if (phase === "opening") { const t = setTimeout(() => setPhase("scene"), 2200); return () => clearTimeout(t); }
    if (phase === "scene") { const t = setTimeout(() => setPhase("pages"), model.scene ? 5000 : 2800); return () => clearTimeout(t); }
    return undefined;
  }, [phase, model.scene, run]);

  const vars = { "--el-bg": model.bg, "--el-paper": model.paper, "--el-ink": model.ink, "--el-paper-ink": model.paperInk, "--el-accent": model.accent, "--el-seal": model.seal, "--el-seal-ink": model.sealInk, "--el-zoom": model.envZoom } as CSSProperties;
  const replay = () => { setRun((r) => r + 1); setPhase("closed"); window.scrollTo({ top: 0 }); };

  return (
    <div className="elite-root" style={vars} key={run}>
      <div className="elite-bar">
        {inv ? (topLeft ?? <span />) : <Link to="/elite" className="elite-btn">← Espace Élite</Link>}
        <button type="button" className="elite-btn" onClick={replay}>↻ Revoir</button>
      </div>

      {(phase === "opening" || phase === "scene") && (
        <div className="elite-scene">
          {model.scene ? (
            <>
              <img src={model.scene} alt="" className="elite-scene-img" width={768} height={1376} />
              {model.video && <video poster={model.scene} className="elite-scene-img elite-scene-video" autoPlay muted loop playsInline preload="auto" aria-hidden="true" >{model.webm && <source src={model.webm} type="video/webm" />}<source src={model.video} type="video/mp4" /></video>}
              <div className="elite-scene-veil" />
              <div className="elite-scene-text">
                <div className="elite-mono-ring"><span>{mono[0]}</span><span>{mono[1]}</span></div>
                <Letters text="Nous nous marions" delay={2.2} className="elite-kicker" />
                <h1 className="elite-names"><Letters text={data.a} delay={2.8} /><span className="elite-amp">&amp;</span><Letters text={data.b} delay={3.4} /></h1>
              </div>
            </>
          ) : (
            <div className="elite-paper elite-paper--intro">
              <Letters text="Vous êtes" className="elite-kicker" delay={0.4} />
              <Letters text="CORDIALEMENT" className="elite-caps" delay={0.9} />
              <Letters text="invités" className="elite-kicker" delay={1.8} />
            </div>
          )}
        </div>
      )}

      {(phase === "closed" || phase === "opening") && (
        <div className={`elite-env elite-env--${model.opening} ${phase === "opening" ? "is-opening" : ""}`}>
          <div className="elite-env-half elite-env-l" style={{ "--el-img": `url(${model.envelope})` } as CSSProperties} />
          <div className="elite-env-half elite-env-r" style={{ "--el-img": `url(${model.envelope})` } as CSSProperties} />
          <button type="button" className="elite-seal" onClick={() => setPhase("opening")} aria-label="Ouvrir l'invitation">
            <span>{mono[0]}<em>&amp;</em>{mono[1]}</span>
          </button>
          {phase === "closed" && <p className="elite-hint">Touchez le cachet pour ouvrir</p>}
        </div>
      )}

      {phase === "pages" && (
        <div className="elite-pages">
          <section className="elite-paper">
            <p className="elite-kicker">Nous nous marions</p>
            <h1 className="elite-names elite-names--ink"><span className="elite-write">{data.a}</span><span className="elite-amp">&amp;</span><span className="elite-write" style={{ animationDelay: "0.9s" }}>{data.b}</span></h1>
            <div className="elite-rule" />
            <p className="elite-date">{data.date}</p>
            <p className="elite-place">{data.place}</p>
          </section>
          {program.length > 0 && <section className="elite-paper">
            <h2 className="elite-h2">Le programme</h2>
            {program.map((p, i) => (
              <div key={i} className="elite-row"><span>{p.label}</span><strong>{p.time}</strong></div>
            ))}
          </section>}
          {inv ? (<>
            {!isHidden(inv, "rsvp") && <section className="elite-paper elite-form"><RsvpBlock inv={inv} /></section>}
            {!isHidden(inv, "guestbook") && <section className="elite-paper elite-form"><GuestbookBlock inv={inv} /></section>}
            <section className="elite-paper"><button type="button" className="elite-btn elite-btn--ink" onClick={replay}>↻ Revoir la cinématique</button></section>
          </>) : (
          <section className="elite-paper">
            <h2 className="elite-h2">Merci de confirmer</h2>
            <p className="elite-place">Votre présence sera notre plus beau cadeau.</p>
            <Link to="/creer" search={{ type: "Mariage", elite: model.id } as never} className="elite-cta">Créer mon invitation Élite</Link>
            <button type="button" className="elite-btn elite-btn--ink" onClick={replay}>↻ Revoir la cinématique</button>
          </section>)}
        </div>
      )}
    </div>
  );
}
