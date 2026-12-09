import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import QRCode from "qrcode";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DEMO, encodeInvitation, THEMES, type ThemeId } from "@/lib/invitation";
import { InvitationCard } from "@/components/InvitationCard";
import { MOTION_LABEL, TEMPLATE_BY_ID, demoForTemplate } from "@/lib/templates";
import { ambianceProps } from "@/lib/ambiance";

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

export function ModelSheet({ theme, tpl, onClose }: { theme: ThemeId | null; tpl?: string | undefined; onClose: () => void }) {
  const [qr, setQr] = useState<string>("");
  const base = THEMES.find((x) => x.id === theme);
  const template = tpl ? TEMPLATE_BY_ID[tpl] : undefined;
  const t = base && { ...base, name: template?.name ?? base.name, desc: template?.ambiance.musicStyle ?? base.desc };
  const { id: _demoId, music: _demoMusic, ...previewInvitation } = DEMO;
  const inv = theme ? { ...previewInvitation, ...demoForTemplate(template), theme, tpl: template?.id, ambiance: template?.ambiance, cover: undefined, photos: [] } : undefined;
  const code = inv ? encodeInvitation(inv) : "";
  const amb = ambianceProps(template?.ambiance);

  useEffect(() => {
    if (!theme) return;
    const url = `${window.location.origin}/invitation?d=${code}`;
    QRCode.toDataURL(url, { margin: 1, width: 320 }).then(setQr).catch(() => setQr(""));
  }, [theme, code]);

  if (!t || !theme || !inv) return null;
  const d = MODEL_DETAILS[theme];
  const premium = t.tier === "premium";

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92svh] max-w-3xl overflow-y-auto p-0 sm:rounded-2xl">
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          <div className={`model-preview theme-${theme} ${amb.className} overflow-hidden md:rounded-l-2xl`} style={amb.style}>
            <InvitationCard inv={inv} />
          </div>
          <div className="space-y-5 p-6">
            <div>
              <span className={premium ? "rounded-full bg-primary px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-primary-foreground" : "rounded-full bg-muted px-3 py-1 text-[0.6rem] uppercase tracking-[0.2em]"}>{premium ? "Premium" : "Standard"}</span>
              <DialogTitle className="mt-3 text-3xl">{t.name}</DialogTitle>
              <DialogDescription className="mt-1">{t.desc}</DialogDescription>
            </div>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Finitions</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">{(template ? [template.name, "Décor original", "Palette assortie"] : d.finish).map((f) => <span key={f} className="rounded-full border px-2.5 py-1 text-xs">{f}</span>)}</dd></div>
              <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Typographie</dt><dd className="mt-1">{template ? `${template.ambiance.display} & ${template.ambiance.script}` : d.fonts}</dd></div>
              {template?.motion && <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Animation</dt><dd className="mt-1">{MOTION_LABEL[template.motion]}</dd></div>}
              <div><dt className="text-xs uppercase tracking-widest text-muted-foreground">Ambiance musicale</dt><dd className="mt-1">{template?.ambiance.musicStyle ?? d.music}</dd></div>
            </dl>
            <div className="flex items-center gap-4 rounded-xl border p-3">
              {qr ? <img src={qr} alt={`QR code de la démo ${t.name}`} width={96} height={96} className="h-24 w-24 rounded" /> : <div className="h-24 w-24 animate-pulse rounded bg-muted" />}
              <p className="text-xs text-muted-foreground">Scannez avec votre téléphone pour vivre la démo animée en conditions réelles.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to="/invitation" search={{ d: code }} className="flex-1 rounded-full border px-5 py-3 text-center text-sm font-medium hover:bg-muted">Voir la démo animée</Link>
              <Link to="/creer" search={{ theme, ...(template ? { tpl: template.id } : {}) }} className="flex-1 rounded-full bg-accent px-5 py-3 text-center text-sm font-medium text-accent-foreground hover:opacity-90">Personnaliser ce modèle</Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
