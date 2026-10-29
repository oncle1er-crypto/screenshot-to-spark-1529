import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import QRCode from "qrcode";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DEMO, encodeInvitation, THEMES, type ThemeId } from "@/lib/invitation";
import { THEME_ART } from "@/lib/theme-assets";

/** Caractéristiques affichées dans la fiche de chaque modèle. */
export const MODEL_DETAILS: Record<ThemeId, { finish: string[]; fonts: string; music: string }> = {
  royal: { finish: ["Noir profond", "Ornements dorés", "Cachet de cire"], fonts: "Script & serif classique", music: "Orchestre, cordes solennelles" },
  romantique: { finish: ["Pivoines aquarelle", "Soie blush", "Dorure douce"], fonts: "Script & serif fine", music: "Piano romantique" },
  jardin: { finish: ["Verre dépoli", "Roses poudrées", "Filets d’or"], fonts: "Lora & sans-serif légère", music: "Piano & harpe" },
  atelier: { finish: ["Papier coton bords frangés", "Fleurs séchées", "Photos Polaroid", "Cachet de cire bordeaux"], fonts: "Script manuscrite & serif", music: "Folk acoustique, guitare douce" },
  kraft: { finish: ["Papier kraft déroulé", "Ficelle de jute", "Cachet de cire ocre", "Eucalyptus"], fonts: "Script manuscrite & serif", music: "Guitare folk, ukulélé" },
  polaroid: { finish: ["Cadres Polaroid", "Flou photographique", "Ombres portées", "Papier déchiré"], fonts: "Manuscrite Caveat & serif", music: "Piano lo-fi, guitare douce" },
  afrique: { finish: ["Motifs kente", "Terracotta", "Accents or"], fonts: "Script & serif", music: "Kora, rythmes mandingues" },
  nature: { finish: ["Vert sauge", "Fond crème"], fonts: "Serif italique", music: "Guitare acoustique" },
  moderne: { finish: ["Noir & blanc", "Lignes nettes"], fonts: "Serif italique", music: "Lounge minimal" },
  corporate: { finish: ["Bleu nuit", "Accents métal"], fonts: "Serif italique", music: "Jazz feutré" },
};

export function demoCodeFor(theme: ThemeId) {
  return encodeInvitation({ ...DEMO, theme });
}

export function ModelSheet({ theme, onClose }: { theme: ThemeId | null; onClose: () => void }) {
  const [qr, setQr] = useState<string>("");
  const t = THEMES.find((x) => x.id === theme);
  const code = theme ? demoCodeFor(theme) : "";

  useEffect(() => {
    if (!theme) return;
    const url = `${window.location.origin}/invitation?d=${code}`;
    QRCode.toDataURL(url, { margin: 1, width: 320 }).then(setQr).catch(() => setQr(""));
  }, [theme, code]);

  if (!t || !theme) return null;
  const art = THEME_ART[theme];
  const d = MODEL_DETAILS[theme];
  const premium = t.tier === "premium";

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92svh] max-w-3xl overflow-y-auto p-0 sm:rounded-2xl">
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          <div className={`theme-${theme} relative aspect-[3/4.1] overflow-hidden md:rounded-l-2xl`}>
            {art ? <img src={art} alt="" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" /> : <div className="inv inv-pattern absolute inset-0" />}
            <div className="inv-accent absolute inset-0 flex flex-col items-center justify-center p-10 text-center" style={{ color: "var(--inv-fg)" }}>
              <p className="inv-accent text-[0.6rem] uppercase tracking-[0.45em]">Mariage</p>
              <p className={theme === "jardin" ? "mt-2 font-lora text-4xl" : premium ? "mt-2 font-script text-5xl" : "mt-2 font-display text-3xl italic"}>Awa &amp; Kouadio</p>
              <p className="mt-2 font-display text-xs tracking-[0.2em]">14 · 02 · 2027</p>
            </div>
          </div>
          <div className="space-y-5 p-6">
            <div>
              <span className={premium ? "bg-gold-gradient rounded-full px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-background" : "rounded-full bg-muted px-3 py-1 text-[0.6rem] uppercase tracking-[0.2em]"}>{premium ? "Premium" : "Standard"}</span>
              <DialogTitle className="mt-3 text-3xl">{t.name}</DialogTitle>
              <DialogDescription className="mt-1">{t.desc}</DialogDescription>
            </div>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Finitions</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">{d.finish.map((f) => <span key={f} className="rounded-full border px-2.5 py-1 text-xs">{f}</span>)}</dd></div>
              <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Typographie</dt><dd className="mt-1">{d.fonts}</dd></div>
              <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Ambiance musicale</dt><dd className="mt-1">{d.music}</dd></div>
            </dl>
            <div className="flex items-center gap-4 rounded-xl border p-3">
              {qr ? <img src={qr} alt={`QR code de la démo ${t.name}`} width={96} height={96} className="h-24 w-24 rounded" /> : <div className="h-24 w-24 animate-pulse rounded bg-muted" />}
              <p className="text-xs text-muted-foreground">Scannez avec votre téléphone pour vivre la démo animée en conditions réelles.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to="/invitation" search={{ d: code }} className="flex-1 rounded-full border px-5 py-3 text-center text-sm font-medium hover:bg-muted">Voir la démo animée</Link>
              <Link to="/creer" search={{ theme }} className="flex-1 rounded-full bg-accent px-5 py-3 text-center text-sm font-medium text-accent-foreground hover:opacity-90">Personnaliser ce modèle</Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
