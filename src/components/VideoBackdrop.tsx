import { useEffect, useRef, useState } from "react";
import type { InvitationVideo } from "@/lib/video-upload";

/** Décor animé continu : vidéo muette en boucle, voilée par la couleur du thème pour rester lisible. */
export function VideoBackdrop({ video }: { video: InvitationVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowed(!mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (allowed) void el.play().catch(() => { /* autoplay refusé : l'affiche reste visible */ });
    else el.pause();
  }, [allowed, video.url]);

  return (
    <div className="inv-video" aria-hidden="true">
      <video ref={ref} src={video.url} poster={video.poster} muted loop playsInline preload="metadata" tabIndex={-1} disablePictureInPicture />
      <div className="inv-video-scrim" />
    </div>
  );
}
