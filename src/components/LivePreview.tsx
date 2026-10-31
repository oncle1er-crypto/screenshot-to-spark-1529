import { useEffect, useState } from "react";

/** Aperçu fidèle : affiche la vraie page invité (même rendu, Élite inclus) dans un cadre téléphone. */
export function LivePreview({ code, tall = false }: { code: string; tall?: boolean }) {
  const [src, setSrc] = useState(code);
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setSrc(code), 700);
    return () => clearTimeout(t);
  }, [code]);
  return (
    <div>
      <div className={`mx-auto w-full max-w-[360px] overflow-hidden rounded-[2rem] border-[6px] border-foreground/80 bg-background shadow-luxe ${tall ? "h-[80vh]" : "h-[680px]"}`}>
        <iframe key={n} title="Aperçu réel de l'invitation" src={`/invitation?d=${encodeURIComponent(src)}`} className="h-full w-full" />
      </div>
      <div className="mt-2 flex items-center justify-center gap-3 text-xs text-muted-foreground">
        <span>Aperçu identique à ce que verront vos invités</span>
        <button type="button" onClick={() => setN((v) => v + 1)} className="rounded-full border px-3 py-1">↻ Rejouer</button>
      </div>
    </div>
  );
}
