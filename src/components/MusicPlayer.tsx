import { useEffect, useRef, useState } from "react";
import { clampVolume, type MusicPrefs } from "@/lib/invitation";

/**
 * Lecteur de musique d'ambiance.
 * - Ne s'affiche que si une piste est configurée (jamais de faux lecteur).
 * - Aucun son avant interaction : la lecture est tentée dans le geste « Ouvrir »
 *   (autoStart) ou au clic sur « Activer la musique » si le navigateur bloque.
 * - Montée progressive du volume jusqu'au niveau choisi (20–30 % par défaut).
 * - Après une pause volontaire, aucune reprise automatique.
 * - La musique s'arrête quand on quitte l'invitation (démontage du composant).
 */
export function MusicPlayer({ music, autoStart }: { music: MusicPrefs | undefined; autoStart: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "blocked">("idle");
  const [volume, setVolume] = useState(() => clampVolume(music?.volume));
  const [showVolume, setShowVolume] = useState(false);

  const url = music?.enabled ? music.url.trim() : "";

  const clearFade = () => {
    if (fadeRef.current) clearInterval(fadeRef.current);
    fadeRef.current = null;
  };

  const fadeTo = (target: number) => {
    const a = audioRef.current;
    if (!a) return;
    clearFade();
    fadeRef.current = setInterval(() => {
      const next = a.volume + (target - a.volume) * 0.18;
      if (Math.abs(target - next) < 0.01) {
        a.volume = target;
        clearFade();
      } else {
        a.volume = next;
      }
    }, 90);
  };

  const tryPlay = () => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0;
    a.play()
      .then(() => {
        setState("playing");
        fadeTo(volume);
      })
      .catch(() => setState("blocked"));
  };

  // Tentative de lecture dans le geste d'ouverture de l'invitation.
  useEffect(() => {
    if (autoStart && url && state === "idle") tryPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, url]);

  // Arrêt propre à la sortie de la page.
  useEffect(
    () => () => {
      clearFade();
      audioRef.current?.pause();
    },
    [],
  );

  if (!url) return null;

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (state === "playing") {
      clearFade();
      a.pause();
      setState("paused");
    } else {
      tryPlay();
    }
  };

  const changeVolume = (v: number) => {
    setVolume(v);
    const a = audioRef.current;
    if (a) {
      clearFade();
      a.volume = v;
    }
  };

  const label =
    state === "playing" ? "Mettre la musique en pause"
    : state === "blocked" ? "Activer la musique"
    : "Écouter la musique";

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <audio ref={audioRef} src={url} loop preload="none" />
      {showVolume && (
        <div className="glass-panel theme-jardin px-4 py-3">
          <label className="flex items-center gap-2 text-xs">
            <span aria-hidden>♪</span>
            <span className="sr-only">Volume de la musique</span>
            <input
              type="range" min={0} max={100} value={Math.round(volume * 100)}
              aria-label="Volume de la musique"
              onChange={(e) => changeVolume(Number(e.target.value) / 100)}
              className="w-28 accent-[oklch(0.52_0.1_12)]"
            />
          </label>
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => setShowVolume((s) => !s)}
          aria-label="Régler le volume"
          aria-expanded={showVolume}
          className="glass-panel theme-jardin inv-fg flex h-11 w-11 items-center justify-center text-sm transition hover:scale-105"
          style={{ color: "var(--inv-accent)" }}
        >
          ♫
        </button>
        <button
          onClick={toggle}
          aria-label={label}
          className="glass-panel theme-jardin flex h-11 items-center gap-2 px-4 text-xs font-medium tracking-wide transition hover:scale-105"
          style={{ color: "var(--inv-accent)" }}
        >
          <span aria-hidden>{state === "playing" ? "❚❚" : "▶"}</span>
          {state === "blocked" ? "Activer la musique" : state === "playing" ? "Musique" : "Musique"}
        </button>
      </div>
    </div>
  );
}
