import { useEffect, useRef, useState } from "react";
import { clampVolume, type MusicPrefs } from "@/lib/invitation";
import { parseYouTubeId } from "@/lib/invitation-extras";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/**
 * Lecteur de musique d'ambiance.
 * - Ne s'affiche que si une piste est configurée (jamais de faux lecteur).
 * - Deux sources : fichier audio (MP3/OGG) ou lien YouTube.
 * - Aucun son avant interaction : la lecture est tentée dans le geste « Ouvrir »
 *   (autoStart) ou au clic sur « Activer la musique » si le navigateur bloque.
 * - Volume initial doux (20–30 % par défaut), montée progressive pour l'audio fichier.
 * - Après une pause volontaire, aucune reprise automatique ; arrêt à la sortie de la page.
 * - YouTube impose un lecteur visible : le mini-lecteur reste affiché en bas à droite.
 */
export function MusicPlayer({ music, autoStart }: { music: MusicPrefs | undefined; autoStart: boolean }) {
  const url = music?.enabled ? music.url.trim() : "";
  if (!url) return null;
  const ytId = parseYouTubeId(url);
  const volume = clampVolume(music?.volume);
  return ytId ? (
    <YouTubePlayer videoId={ytId} autoStart={autoStart} volume={volume} />
  ) : (
    <AudioPlayer url={url} autoStart={autoStart} volume={volume} />
  );
}

/* ---------------- Fichier audio (MP3/OGG) ---------------- */

function AudioPlayer({ url, autoStart, volume: target }: { url: string; autoStart: boolean; volume: number }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "blocked">("idle");
  const [volume, setVolume] = useState(target);
  const [showVolume, setShowVolume] = useState(false);

  const clearFade = () => {
    if (fadeRef.current) clearInterval(fadeRef.current);
    fadeRef.current = null;
  };

  const fadeTo = (v: number) => {
    const a = audioRef.current;
    if (!a) return;
    clearFade();
    fadeRef.current = setInterval(() => {
      const next = a.volume + (v - a.volume) * 0.18;
      if (Math.abs(v - next) < 0.01) {
        a.volume = v;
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

  useEffect(() => {
    if (autoStart && state === "idle") tryPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  useEffect(
    () => () => {
      clearFade();
      audioRef.current?.pause();
    },
    [],
  );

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
          className="glass-panel theme-jardin flex h-11 w-11 items-center justify-center text-sm transition hover:scale-105"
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
          {state === "blocked" ? "Activer la musique" : "Musique"}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Lien YouTube ---------------- */

function loadYouTubeApi(): Promise<void> {
  return new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    }
  });
}

function YouTubePlayer({ videoId, autoStart, volume }: { videoId: string; autoStart: boolean; volume: number }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const autoStartRef = useRef(autoStart);
  autoStartRef.current = autoStart;

  useEffect(() => {
    let cancelled = false;
    loadYouTubeApi()
      .then(() => {
        if (cancelled || !hostRef.current) return;
        playerRef.current = new window.YT.Player(hostRef.current, {
          videoId,
          width: 176,
          height: 99,
          playerVars: { loop: 1, playlist: videoId, rel: 0, modestbranding: 1, playsinline: 1 },
          events: {
            onReady: (e: any) => {
              e.target.setVolume(Math.round(volume * 100));
              setReady(true);
              if (autoStartRef.current) e.target.playVideo();
            },
            onStateChange: (e: any) => {
              setPlaying(e.data === window.YT?.PlayerState?.PLAYING);
            },
            onError: () => setFailed(true),
          },
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  // Si le lecteur n'était pas prêt au moment du geste « Ouvrir », jouer dès qu'il l'est.
  useEffect(() => {
    if (autoStart && ready) playerRef.current?.playVideo?.();
  }, [autoStart, ready]);

  const toggle = () => {
    const p = playerRef.current;
    if (!p) return;
    if (playing) p.pauseVideo();
    else p.playVideo();
  };

  if (failed) {
    return (
      <p role="status" className="glass-panel theme-jardin fixed bottom-4 right-4 z-50 max-w-[15rem] px-4 py-2.5 text-[0.7rem]" style={{ color: "var(--inv-accent)" }}>
        La musique n'a pas pu être chargée. L'invitation reste entièrement utilisable.
      </p>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <div className="glass-panel theme-jardin overflow-hidden p-1.5">
        <div ref={hostRef} className="h-[99px] w-[176px] overflow-hidden rounded-lg" aria-hidden />
        <div className="flex items-center justify-between gap-2 px-1 pt-1.5">
          <button
            onClick={toggle}
            aria-label={playing ? "Mettre la musique en pause" : "Écouter la musique"}
            className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.7rem] font-medium transition hover:opacity-80"
            style={{ color: "var(--inv-accent)" }}
          >
            <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
            Musique
          </button>
          <label className="flex items-center gap-1.5 text-[0.7rem]" style={{ color: "var(--inv-accent)" }}>
            <span aria-hidden>♪</span>
            <span className="sr-only">Volume de la musique</span>
            <input
              type="range" min={0} max={100} defaultValue={Math.round(volume * 100)}
              aria-label="Volume de la musique"
              onChange={(e) => playerRef.current?.setVolume?.(Number(e.target.value))}
              className="w-16 accent-[oklch(0.52_0.1_12)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
