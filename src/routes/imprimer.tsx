import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Printer, ArrowLeft } from "lucide-react";
import QRCode from "qrcode";
import { DEMO, decodeInvitation, encodeInvitation, formatDate } from "@/lib/invitation";
import { printContent } from "@/lib/print-invitation";
import { listGuestbook } from "@/lib/responses.functions";
import { InvitationCard } from "@/components/InvitationCard";
import { MonthCalendarBlock } from "@/components/InvitationExtras";
import { Button } from "@/components/ui/button";
import { CropMarks } from "@/components/CropMarks";

const guestbookQuery = (d?: string) => {
  const inv = (d && decodeInvitation(d)) || DEMO;
  const { guestbook } = printContent(inv);
  return queryOptions({ queryKey: ["print-guestbook", inv.id, guestbook], queryFn: () => guestbook && inv.id && inv.id !== "demo" ? listGuestbook({ data: { id: inv.id } }) : Promise.resolve([]), staleTime: 30_000 });
};

export const Route = createFileRoute("/imprimer")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { d?: string; pdf?: string } => ({
    ...(typeof s["d"] === "string" ? { d: s["d"] } : {}),
    ...(s["pdf"] === "1" || s["pdf"] === 1 ? { pdf: "1" } : {}),
  }),
  loaderDeps: ({ search: { d } }) => ({ d }),
  loader: async ({ context, deps }) => { await context.queryClient.ensureQueryData(guestbookQuery(deps.d)); },
  head: () => ({ meta: [
    { title: "Invitation complète imprimable A4 — ECF Invitations IA" },
    { name: "description", content: "Votre invitation complète sur papier A4 : photos, cérémonie, réception, programme, cadeaux et QR code de réponse." },
    { property: "og:title", content: "Invitation complète A4 — ECF" },
    { property: "og:description", content: "Toutes les rubriques visibles de votre invitation, prêtes à imprimer." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  errorComponent: () => <PrintError />,
  notFoundComponent: () => <p className="p-8">Invitation introuvable.</p>,
  component: Imprimer,
});

function PrintError() {
  const router = useRouter();
  return <main className="space-y-4 p-8"><p role="alert">La version imprimable n’a pas pu être chargée.</p><Button onClick={() => void router.invalidate()}>Réessayer</Button></main>;
}

function Imprimer() {
  const { d, pdf } = Route.useSearch();
  const { data: entries } = useSuspenseQuery(guestbookQuery(d));
  const { inv, photos, program, payments, rsvp, guestbook } = printContent((d && decodeInvitation(d)) || DEMO);
  const [qr, setQr] = useState({ url: "", img: "" });
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    let active = true;
    const url = inv.id && inv.id !== "demo" ? `${window.location.origin}/i/${inv.id}` : `${window.location.origin}/invitation?d=${d ?? encodeInvitation(inv)}`;
    QRCode.toDataURL(url, { margin: 1, width: 480, errorCorrectionLevel: "M" }).then((img) => { if (active) setQr({ url, img }); }).catch(() => { if (active) setQr({ url, img: "" }); });
    return () => { active = false; };
  }, [d, inv.id]);

  const print = async () => {
    setPrinting(true);
    try {
      await document.fonts.ready;
      await Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>(".print-root img")).map(async (image) => {
        image.loading = "eager";
        await image.decode().catch(() => {});
      }));
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      window.print();
    } finally { setPrinting(false); }
  };
  useEffect(() => {
    if (pdf !== "1" || !qr.url) return;
    const timer = setTimeout(() => { void print(); }, 100);
    return () => clearTimeout(timer);
  }, [pdf, qr.url]);

  return <div className="print-root min-h-screen bg-muted py-8 print:bg-background print:py-0">
    <div className="no-print mx-auto mb-6 max-w-[210mm] space-y-3 px-4"><div className="flex flex-wrap items-center justify-between gap-3"><Button variant="link" asChild className="px-0"><Link to="/creer"><ArrowLeft /> Retour à l’éditeur</Link></Button><Button onClick={() => void print()} disabled={printing || !qr.url}><Printer />{printing ? "Préparation…" : "Imprimer / enregistrer en PDF"}</Button></div><p className="text-sm text-muted-foreground">Carte A5 avec traits de coupe, puis invitation complète sur feuilles A4. Taille réelle (100 %), sans marges, avec arrière-plans activés.</p></div>
    <section className="a4-page print-card-sheet mx-auto flex flex-col items-center bg-background p-[12mm] text-foreground shadow-lg print:shadow-none">
      <div className="relative mt-[22mm] h-[210mm] w-[148mm]" data-testid="carte-a5"><CropMarks /><InvitationCard inv={inv} className="h-full w-full [&_.inv]:aspect-auto [&_.inv]:h-[210mm] [&_.inv]:rounded-none [&_.shadow-luxe]:shadow-none" /></div>
      <p className="mt-auto w-full border-t border-dashed pt-[3mm] text-[8pt] leading-snug text-muted-foreground"><b>Découpage :</b> carte 148 × 210 mm (A5). Papier 300–350 g/m², taille réelle 100 %. Laissez sécher 10 min puis reliez les traits de coupe à la règle métallique et au cutter.</p>
    </section>
    <article className="print-complete mx-auto mt-8 bg-background text-foreground shadow-lg print:mt-0 print:shadow-none" aria-label="Invitation complète A4">
      <header className="print-section border-b pb-6"><p className="text-xs uppercase text-primary">{inv.type}</p><h1 className="mt-3 break-words font-serif text-4xl">{inv.title}</h1><p className="mt-2 text-sm">{inv.hosts}</p><p className="mt-3 capitalize">{formatDate(inv.date)}</p>{inv.welcome && <p className="mt-3 font-serif italic">{inv.welcome}</p>}</header>
      <section className="print-section"><h2>La cérémonie</h2>{inv.message && <p className="font-serif text-xl italic">« {inv.message} »</p>}{inv.families && <p>{inv.families}</p>}<p><b>{inv.time.replace(":", "H")}</b>{inv.place && ` · ${inv.place}`}</p>{inv.address && <p>{inv.address}</p>}</section>
      {(inv.receptionPlace || inv.receptionAddress) && <section className="print-section"><h2>La réception</h2><p className="font-semibold">{inv.receptionPlace}</p><p>{inv.receptionAddress}</p></section>}
      {photos.length > 0 && <section className="print-section print-gallery"><h2>Nos photographies</h2><div className="grid grid-cols-2 gap-4">{photos.map((src, i) => <figure key={src + i} className="print-photo"><img src={src} alt={`Photographie ${i + 1} sur ${photos.length}`} loading="eager" className="aspect-[4/3] w-full object-cover" /></figure>)}</div></section>}
      {inv.date && <section className="print-section"><h2>Le grand jour</h2><MonthCalendarBlock inv={inv} /></section>}
      {inv.dress && <section className="print-section"><h2>Code vestimentaire</h2><p>{inv.dress}</p></section>}
      {program.length > 0 && <section className="print-section"><h2>Programme de la journée</h2><ol className="divide-y">{program.map((step, i) => <li key={i} className="flex gap-6 py-2"><span className="w-16 shrink-0 font-semibold tabular-nums">{step.time.replace(":", "H")}</span><span>{step.label}</span></li>)}</ol></section>}
      {rsvp && <section className="print-section"><h2>Confirmer sa présence</h2>{inv.rsvpDeadline && <p>Merci de répondre avant le {formatDate(inv.rsvpDeadline)}.</p>}<p>Confirmez votre présence ou votre absence sur l’invitation numérique.{inv.allowGuests && " Vous pourrez y indiquer vos accompagnants."}</p></section>}
      {guestbook && <section className="print-section"><h2>Livre d’or</h2><p>Laissez un mot aux hôtes sur l’invitation numérique.</p>{entries.slice(0, 20).map((g) => <blockquote key={g.id} className="print-message border-l-2 pl-4"><p className="font-serif text-lg italic">« {g.message} »</p><p className="mt-1 text-xs text-muted-foreground">— {g.name}</p></blockquote>)}</section>}
      {payments.length > 0 && <section className="print-section"><h2>Enveloppe digitale</h2>{inv.giftNote && <p>{inv.giftNote}</p>}<dl className="divide-y">{payments.map((p, i) => <div key={i} className="py-2"><dt className="font-semibold">{p.provider}</dt><dd className="break-words">{p.number}{p.holder && ` · ${p.holder}`}</dd></div>)}</dl></section>}
      <section className="print-section"><h2>Informations pratiques</h2><p>{inv.place}{inv.address && ` · ${inv.address}`}</p><p>Le lien numérique permet d’ouvrir l’itinéraire et d’ajouter l’événement à votre agenda.</p></section>
      <footer className="print-section border-t pt-6"><h2>Votre invitation numérique</h2><div className="flex items-center gap-5">{qr.img && <img src={qr.img} alt="QR code de l’invitation" width={110} height={110} className="h-[28mm] w-[28mm]" />}<div className="min-w-0"><p>Scannez pour ouvrir l’invitation{rsvp ? ", répondre" : ""}{guestbook ? " et signer le livre d’or" : ""}.</p><p className="mt-2 break-all text-xs">{qr.url.length < 100 ? qr.url : "Lien de l’invitation inclus dans le QR code"}</p>{inv.music?.enabled && inv.music.url && <p className="mt-2 text-xs text-muted-foreground">La musique accompagne la version numérique.</p>}</div></div><p className="mt-5 font-serif italic">Merci de partager ce moment avec nous.</p><p className="mt-3 text-xs text-muted-foreground">Créé avec ECF Invitations IA</p></footer>
    </article>
  </div>;
}
