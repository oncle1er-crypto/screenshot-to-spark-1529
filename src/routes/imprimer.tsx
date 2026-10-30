import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { DEMO, THEMES, decodeInvitation, encodeInvitation, formatDate } from "@/lib/invitation";
import { MODEL_DETAILS } from "@/components/ModelSheet";
import { parseYouTubeId } from "@/lib/invitation-extras";
import { InvitationCard } from "@/components/InvitationCard";
import { ambianceProps } from "@/lib/ambiance";
import { CropMarks } from "@/components/CropMarks";

export const Route = createFileRoute("/imprimer")({
  validateSearch: (s: Record<string, unknown>): { d?: string | undefined; pdf?: string | undefined } => ({
    d: typeof s["d"] === "string" ? s["d"] : undefined,
    pdf: s["pdf"] === "1" || s["pdf"] === 1 ? "1" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Version imprimable A4 — ECF Invitations IA" },
      { name: "description", content: "Imprimez votre invitation au format A4 avec photos, programme et informations pratiques." },
      { property: "og:title", content: "Invitation imprimable A4 — ECF" },
      { property: "og:description", content: "Le carton papier assorti à votre invitation digitale." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Imprimer,
});

function Imprimer() {
  const { d, pdf } = Route.useSearch();
  useEffect(() => {
    if (pdf !== "1") return;
    // Laisse le temps aux images et au QR code de se charger avant d'ouvrir « Enregistrer en PDF ».
    const t = setTimeout(() => window.print(), 1200);
    return () => clearTimeout(t);
  }, [pdf]);
  const inv = (d && decodeInvitation(d)) || DEMO;
  const photos = (inv.photos ?? []).filter(Boolean).slice(0, 4);
  const program = inv.program.filter((p) => p.label);
  const [qr, setQr] = useState({ url: "", img: "" });
  useEffect(() => {
    const url = inv.id && inv.id !== "demo"
      ? `${window.location.origin}/i/${inv.id}`
      : `${window.location.origin}/invitation?d=${d ?? encodeInvitation(inv)}`;
    QRCode.toDataURL(url, { margin: 1, width: 480, errorCorrectionLevel: "M" }).then((img) => setQr({ url, img })).catch(() => {});
  }, [d, inv.id]);
  const theme = THEMES.find((t) => t.id === inv.theme);
  const details = MODEL_DETAILS[inv.theme];
  const amb = ambianceProps(inv.ambiance);
  const framed = inv.theme === "polaroid" || inv.theme === "atelier" || inv.theme === "kraft";
  const tilt = [-3, 2.5, -1.5, 3];
  const music = inv.music?.enabled && inv.music.url ? (parseYouTubeId(inv.music.url) ? "Piste YouTube choisie par les hôtes" : "Piste audio choisie par les hôtes") : "Aucune musique";

  return (
    <div className="print-root min-h-screen bg-muted py-8 print:bg-transparent print:py-0">
      <style>{`@page { size: A4; margin: 0; } @media print { .no-print { display: none !important; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
      <div className="no-print mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4">
        <Link to="/creer" className="text-sm underline">← Retour à l'éditeur</Link>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">
          Imprimer / enregistrer en PDF
        </button>
      </div>

      {/* Page 1 : le carton, format A5 exact (148 × 210 mm) avec traits de coupe */}
      <section className="a4-page mx-auto flex flex-col items-center bg-background p-[12mm] text-foreground shadow-lg print:shadow-none">
        <div className="relative mt-[22mm] h-[210mm] w-[148mm]" data-testid="carte-a5">
          <CropMarks />
          <InvitationCard inv={inv} className="h-full w-full [&_.inv]:aspect-auto [&_.inv]:h-[210mm] [&_.inv]:rounded-none [&_.shadow-luxe]:shadow-none" />
        </div>
        <p className="mt-auto w-full border-t border-dashed pt-[3mm] text-[8pt] leading-snug text-muted-foreground">
          <b>✂ Découpage :</b> carte 148 × 210 mm (A5). Imprimez à 100 % (« taille réelle »), marges « aucune », sur papier 300–350 g/m². Laissez sécher 10 min, puis coupez à la règle métallique et au cutter en reliant les traits des quatre coins.
        </p>
      </section>

      {/* Page 2 : informations pratiques */}
      <section className={`theme-${inv.theme} ${amb.className} a4-page mx-auto mt-8 p-[18mm] shadow-lg print:mt-0 print:shadow-none ${inv.ambiance || inv.theme === "polaroid" ? "inv" : "bg-background"}`} style={amb.style}>
        <div className={`flex h-full flex-col gap-8 text-center ${inv.theme === "polaroid" ? "torn-paper inv px-[10mm] py-[12mm]" : inv.ambiance ? "" : "text-foreground"}`}>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">{inv.type}</p>
            <h1 className="font-display text-5xl">{inv.title}</h1>
            <p className="mt-2 capitalize">{formatDate(inv.date)}{inv.time && ` · ${inv.time.replace(":", "H")}`}</p>
          </div>
          {inv.families && <p className="mx-auto max-w-[140mm] text-sm italic">{inv.families}</p>}
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div><p className="text-xs uppercase tracking-widest text-muted-foreground">Cérémonie</p><p className="font-semibold">{inv.place}</p><p>{inv.address}</p></div>
            <div><p className="text-xs uppercase tracking-widest text-muted-foreground">Réception</p><p className="font-semibold">{inv.receptionPlace || inv.place}</p><p>{inv.receptionAddress || inv.address}</p></div>
          </div>
          {program.length > 0 && (
            <div>
              <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Programme</p>
              <ul className="mx-auto max-w-[110mm] space-y-1 text-sm">
                {program.map((p, i) => <li key={i} className="flex justify-between border-b border-dotted py-1"><span>{p.time}</span><span>{p.label}</span></li>)}
              </ul>
            </div>
          )}
          {photos.length > 0 && (
            <div className={`grid gap-3 ${photos.length > 1 ? "grid-cols-2" : ""}`}>
              {photos.map((src, i) => framed ? (
                <figure key={i} className="polaroid-frame mx-auto w-[58mm]" style={{ transform: `rotate(${tilt[i]}deg)` }}>
                  <img src={src} alt={`Photo ${i + 1}`} className="aspect-square w-full object-cover" />
                </figure>
              ) : <img key={i} src={src} alt={`Photo ${i + 1}`} className="aspect-[4/3] max-h-[62mm] w-full rounded-sm object-cover" />)}
            </div>
          )}
          <div className="mt-auto space-y-1 text-sm">
            {inv.dress && <p><b>Dress code :</b> {inv.dress}</p>}
            {inv.rsvpDeadline && <p>Merci de confirmer votre présence avant le {formatDate(inv.rsvpDeadline)}.</p>}
            {qr.img && (
              <div className="mx-auto flex items-center gap-4 pt-3 text-left">
                <img src={qr.img} alt="QR code de l'invitation digitale" width={110} height={110} className="h-[28mm] w-[28mm]" />
                <p className="max-w-[70mm] text-xs">Scannez ce code pour ouvrir l'invitation digitale, confirmer votre présence et signer le livre d'or.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Page 3 : fiche modèle complète (pour l'imprimeur et les hôtes) */}
      <section className="a4-page mx-auto mt-8 bg-background p-[16mm] text-sm text-foreground shadow-lg print:mt-0 print:shadow-none">
        <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Fiche du faire-part</p>
        <h2 className="mt-1 font-display text-3xl">{theme?.name} — {inv.title}</h2>
        <div className="mt-6 grid grid-cols-[1fr_32mm] gap-6">
          <dl className="grid grid-cols-[34mm_1fr] gap-x-4 gap-y-2">
            <dt className="text-muted-foreground">Événement</dt><dd>{inv.type}</dd>
            <dt className="text-muted-foreground">Hôtes</dt><dd>{inv.hosts}</dd>
            {inv.families && <><dt className="text-muted-foreground">Familles</dt><dd>{inv.families}</dd></>}
            <dt className="text-muted-foreground">Date & heure</dt><dd className="capitalize">{formatDate(inv.date)}{inv.time && ` · ${inv.time.replace(":", "H")}`}</dd>
            <dt className="text-muted-foreground">Cérémonie</dt><dd>{inv.place}, {inv.address}</dd>
            {inv.receptionPlace && <><dt className="text-muted-foreground">Réception</dt><dd>{inv.receptionPlace}{inv.receptionAddress && `, ${inv.receptionAddress}`}</dd></>}
            <dt className="text-muted-foreground">Message</dt><dd className="italic">« {inv.message} »</dd>
            {inv.dress && <><dt className="text-muted-foreground">Dress code</dt><dd>{inv.dress}</dd></>}
            {inv.rsvpDeadline && <><dt className="text-muted-foreground">Réponse avant</dt><dd>{formatDate(inv.rsvpDeadline)}</dd></>}
            <dt className="text-muted-foreground">Musique</dt><dd>{music}{details && ` · style conseillé : ${details.music}`}</dd>
            {details && <><dt className="text-muted-foreground">Finitions</dt><dd>{details.finish.join(" · ")}</dd></>}
            {inv.ambiance && <><dt className="text-muted-foreground">Ambiance IA</dt><dd>
              {inv.ambiance.name} · {[inv.ambiance.bg, inv.ambiance.fg, inv.ambiance.accent].map((c) => <span key={c} className="mx-0.5 inline-block h-3 w-3 rounded-full border align-middle" style={{ background: c }} />)} · musique : {inv.ambiance.musicStyle}
            </dd></>}
            {details && <><dt className="text-muted-foreground">Typographie</dt><dd>{details.fonts}</dd></>}
            {program.length > 0 && <><dt className="text-muted-foreground">Programme</dt><dd>{program.map((p) => `${p.time} ${p.label}`).join(" · ")}</dd></>}
          </dl>
          {qr.img && (
            <div className="text-center">
              <img src={qr.img} alt="QR code de l'invitation digitale" width={120} height={120} className="w-[32mm]" />
              <p className="mt-1 break-all text-[0.55rem] text-muted-foreground">{qr.url.length < 60 ? qr.url : "Invitation digitale"}</p>
            </div>
          )}
        </div>
        {photos.length > 0 && (
          <div className="mt-6 grid grid-cols-4 gap-3">
            {photos.map((src, i) => framed ? (
              <figure key={i} className="polaroid-frame" style={{ transform: `rotate(${tilt[i]}deg)` }}>
                <img src={src} alt={`Photo ${i + 1}`} className="aspect-square w-full object-cover" />
              </figure>
            ) : <img key={i} src={src} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-sm object-cover" />)}
          </div>
        )}
      </section>
    </div>
  );
}
