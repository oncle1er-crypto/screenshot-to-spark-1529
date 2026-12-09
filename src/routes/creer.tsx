import { ELITE, ELITE_BY_ID } from "@/lib/elite";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { registerOwner, uploadPhoto } from "@/lib/responses.functions";
import { randomId, decodeInvitation } from "@/lib/invitation";
import { SiteHeader } from "@/components/SiteHeader";
import { LivePreview } from "@/components/LivePreview";
import { DEMO, PROVIDERS, THEMES, TIMEZONES, encodeInvitation, type Invitation, type ThemeId } from "@/lib/invitation";
import { parseYouTubeId } from "@/lib/invitation-extras";
import { MusicAdvisor } from "@/components/MusicAdvisor";
import { MusicUpload } from "@/components/MusicUpload";
import { VideoUpload } from "@/components/VideoUpload";
import { AmbianceGenerator } from "@/components/AmbianceGenerator";
import { MyColors } from "@/components/MyColors";
import { FabricScanner } from "@/components/FabricScanner";
import { CoverGenerator } from "@/components/CoverGenerator";
import { TEMPLATE_BY_ID, demoForTemplate } from "@/lib/templates";
import { EditorPanel } from "@/components/EditorPanel";
import { EliteVideoExport } from "@/components/EliteVideoExport";
import { isHidden, type SectionKey } from "@/lib/invitation";
import { saveAccountInvitation } from "@/lib/account.functions";
import { useAccount } from "@/components/AccountProvider";
import { Button } from "@/components/ui/button";
import { publishInvitationLink, selectInvitationModel } from "@/lib/editor-publication";

export const Route = createFileRoute("/creer")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { theme?: ThemeId; type?: string; tpl?: string; elite?: string } => ({ ...(typeof s["elite"] === "string" && ELITE_BY_ID[s["elite"]] ? { elite: s["elite"] } : {}), ...(typeof s["tpl"] === "string" ? { tpl: s["tpl"] } : {}), ...(typeof s["theme"] === "string" ? { theme: s["theme"] as ThemeId } : {}), ...(typeof s["type"] === "string" ? { type: s["type"] } : {}) }),
  head: () => ({
    meta: [
      { title: "Créer une invitation — ECF Invitations IA" },
      { name: "description", content: "Personnalisez votre invitation numérique avec aperçu en direct, puis partagez-la." },
      { property: "og:title", content: "Créer une invitation — ECF Invitations IA" },
      { property: "og:description", content: "Éditeur d'invitations numériques avec aperçu en temps réel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Creer,
});

const DRAFT_KEY = "ecf-draft";

const field = "w-full rounded-md border bg-card px-3 py-2.5 text-sm outline-none focus:border-accent";

function Creer() {
  const { user } = useAccount();
  const navigate = useNavigate();
  const accountSave = useServerFn(saveAccountInvitation);
  const ownerSave = useServerFn(registerOwner);
  const { theme, type, tpl, elite } = Route.useSearch();
  const tplPatch = (withDemo = true): Partial<Invitation> => { const t = tpl ? TEMPLATE_BY_ID[tpl] : undefined; return elite ? { elite: elite as Invitation["elite"], tpl: undefined, ambiance: undefined } : { ...(t ? { tpl: t.id, theme: t.theme, ambiance: t.ambiance, elite: undefined, ...(withDemo ? demoForTemplate(t) : {}) } : {}), ...(theme && !t ? { theme: theme as ThemeId, elite: undefined, tpl: undefined, ambiance: undefined } : {}) }; };
  const [inv, setInv] = useState<Invitation>({ ...DEMO, ...(type ? { type } : {}), theme: theme && THEMES.some((t) => t.id === theme) ? theme : DEMO.theme, ...tplPatch() });
  const [guest, setGuest] = useState("");
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const [ownerKey, setOwnerKey] = useState("");
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState(false);
  const [publishedCode, setPublishedCode] = useState("");
  const [menu, setMenu] = useState<{ label: string; el: HTMLElement }[] | null>(null);
  const upload = useServerFn(uploadPhoto);
  const [uploading, setUploading] = useState("");

  // Réduit la photo (1600 px max, JPEG) puis l'envoie ; l'adresse obtenue rejoint la galerie.
  const addFiles = async (files: FileList | null) => {
    if (!files?.length || !inv.id || !ownerKey) return;
    const urls: string[] = [];
    for (const [i, f] of Array.from(files).slice(0, 6).entries()) {
      setUploading(`Envoi de la photo ${i + 1}/${Math.min(files.length, 6)}…`);
      try {
        const bmp = await createImageBitmap(f);
        const r = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
        const c = document.createElement("canvas");
        c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
        const ctx = c.getContext("2d");
        if (!ctx) continue;
        ctx.drawImage(bmp, 0, 0, c.width, c.height);
        const data = c.toDataURL("image/jpeg", 0.85).split(",")[1];
        const res = await upload({ data: { id: inv.id, key: ownerKey, type: "image/jpeg", data } });
        if (res.ok) urls.push(res.url); else setUploading(res.error);
      } catch { setUploading("Cette photo n'a pas pu être lue."); }
    }
    if (urls.length) {
      setInv((v) => ({ ...v, photos: [...(v.photos ?? []).filter(Boolean), ...urls] }));
      setUploading(`${urls.length} photo(s) ajoutée(s) ✓`);
    }
    setTimeout(() => setUploading(""), 3000);
  };

  // Brouillon local : reprend l'invitation en cours, sinon en crée une nouvelle avec son identifiant.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { inv: Invitation; key: string };
        if (d.inv?.id && d.key) {
          const t = theme && THEMES.some((x) => x.id === theme) ? { theme } : {};
          // Un brouillon encore intact adopte le contenu de démonstration du modèle (ex. baptême).
          const untouched = d.inv.title === DEMO.title && d.inv.hosts === DEMO.hosts && d.inv.message === DEMO.message;
          setInv({ ...DEMO, ...d.inv, ...t, ...(type ? { type } : {}), ...(theme && !tpl ? { tpl: undefined, ambiance: undefined } : {}), ...tplPatch(untouched) }); setOwnerKey(d.key); return;
        }
      }
    } catch { /* brouillon illisible : on repart de zéro */ }
    setInv((v) => ({ ...v, id: randomId() }));
    setOwnerKey(randomId(24));
  }, []);

  // Sauvegarde automatique du brouillon : « ← Modifier » retrouve toujours la dernière version.
  useEffect(() => {
    if (!inv.id || !ownerKey) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ inv, key: ownerKey })); }
      catch { setSaved("Brouillon non conservé sur cet appareil. Sauvegardez avant de quitter."); }
    }, 300);
    return () => clearTimeout(t);
  }, [inv, ownerKey]);

  const [shortLink, setShortLink] = useState<{ url: string; code: string; guest: string } | null>(null);
  const save = async (): Promise<boolean> => {
    if (!inv.id || !ownerKey || saving) return false;
    setSaving(true);
    try {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ inv, key: ownerKey })); }
      catch { /* Online persistence is still available when browser storage is full. */ }
      const data = { id: inv.id, key: ownerKey, title: inv.title.slice(0, 200), code: encodeInvitation(inv) };
      // Sans compte, la clé propriétaire suffit : l'invitation reste rattachable à un compte plus tard.
      const ok = user ? await accountSave({ data }).then(() => true).catch(() => false) : (await ownerSave({ data })).ok;
      if (ok) setPublishedCode(data.code);
      setSaved(ok ? "Invitation sauvegardée ✓" : "Sauvegarde en ligne impossible. Réessayez avant de partager.");
      setTimeout(() => setSaved(""), 2500);
      return ok;
    } catch { setSaved("Sauvegarde en ligne impossible. Réessayez avant de partager."); return false; }
    finally { setSaving(false); }
  };

  // Réinitialiser : annule toutes les modifications (retour à la dernière version sauvegardée,
  // ou à un modèle vierge quand rien n'a encore été sauvegardé).
  const reinit = () => {
    if (publishedCode) {
      if (!confirm("Annuler toutes les modifications et revenir à la dernière version sauvegardée ?")) return;
      const restored = decodeInvitation(publishedCode);
      if (!restored) return;
      setInv(restored);
      setSaved("Modifications annulées — dernière version sauvegardée restaurée");
      setTimeout(() => setSaved(""), 2500);
      window.scrollTo({ top: 0 });
      return;
    }
    if (!confirm("Effacer toutes les modifications et repartir d'un modèle vierge ? Les réponses déjà reçues restent consultables avec votre ancien lien de suivi.")) return;
    localStorage.removeItem(DRAFT_KEY);
    setInv({ ...DEMO, music: { enabled: false, url: "", volume: 0.25 }, id: randomId() });
    setOwnerKey(randomId(24));
    setPublishedCode(""); setShortLink(null); setSaved("");
    window.scrollTo({ top: 0 });
  };

  // Quitter : laisse l'éditeur et retourne à l'espace personnel (accueil si non connecté).
  const quit = () => { void navigate({ to: user ? "/espace" : "/" }); };

  const openMenu = () => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section > h2"));
    setMenu(els.map((el) => ({ label: el.textContent ?? "", el })));
  };
  const set = (k: "title" | "hosts" | "date" | "time" | "place" | "address" | "message" | "dress" | "giftNote" | "welcome" | "families" | "receptionPlace" | "receptionAddress" | "rsvpDeadline" | "tz") =>
    (e: { target: { value: string } }) => setInv({ ...inv, [k]: e.target.value });

  const toggle = (k: SectionKey, show: boolean) =>
    setInv((v) => ({ ...v, hidden: show ? (v.hidden ?? []).filter((x) => x !== k) : [...new Set([...(v.hidden ?? []), k])] }));
  const code = encodeInvitation(inv);
  const share = async () => {
    if (!inv.id || saving) return;
    setShortLink(null);
    const url = await publishInvitationLink(save, window.location.origin, inv.id, guest);
    if (!url) return;
    setShortLink({ url, code, guest });
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopied(false); }
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_380px]">
        <main className="space-y-4">
          <div>
            <h1 className="text-4xl">Votre invitation</h1>
            <p className="text-sm text-muted-foreground">L'aperçu se met à jour pendant que vous écrivez.</p>
            <p role="status" className="mt-2 text-sm text-muted-foreground">{saving ? "Sauvegarde en cours…" : publishedCode === code ? "Version partagée à jour" : publishedCode ? "Modifications à sauvegarder pour actualiser le lien partagé" : "Brouillon sur cet appareil · copiez le lien pour le publier"}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3" data-testid="model-summary">
            <p className="text-sm">
              <span className="text-muted-foreground">Modèle : </span>
              <strong>{(inv.elite && ELITE_BY_ID[inv.elite]?.name) || (inv.tpl && TEMPLATE_BY_ID[inv.tpl]?.name) || THEMES.find((t) => t.id === inv.theme)?.name || "Personnalisé"}</strong>
              <span className="text-muted-foreground"> · {inv.type}</span>
            </p>
            <Link to="/modeles" className="min-h-11 inline-flex items-center rounded-full border px-4 text-sm font-medium text-primary hover:border-primary">Changer de modèle</Link>
          </div>

          <h2 className="pt-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground" data-testid="editor-group">1 · Informations</h2>
          <EditorPanel icon="💍" title="Informations principales" className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2 text-sm">Titre / noms<input className={field} value={inv.title} onChange={set("title")} /></label>
            <label className="sm:col-span-2 text-sm">Organisateurs<input className={field} value={inv.hosts} onChange={set("hosts")} /></label>
            <label className="text-sm">Date<input type="date" className={field} value={inv.date} onChange={set("date")} /></label>
            <label className="text-sm">Heure<input type="time" className={field} value={inv.time} onChange={set("time")} /></label>
            <label className="text-sm">Fuseau horaire
              <select className={field} value={inv.tz ?? ""} onChange={set("tz")}>
                <option value="">Celui du visiteur</option>
                {TIMEZONES.map((z) => <option key={z} value={z}>{z.replace("_", " ")}</option>)}
              </select>
            </label>
            <label className="text-sm">Lieu de la cérémonie<input className={field} value={inv.place} onChange={set("place")} /></label>
            <label className="sm:col-span-2 text-sm">Adresse<input className={field} value={inv.address} onChange={set("address")} /></label>
            <label className="sm:col-span-2 text-sm">Phrase d'accueil (écran d'entrée)<input className={field} value={inv.welcome ?? ""} onChange={set("welcome")} placeholder="Cordialement invité(e)" /></label>
            <label className="sm:col-span-2 text-sm">Présentation des familles (facultatif)<input className={field} value={inv.families ?? ""} onChange={set("families")} placeholder="Les familles Koné et N'Guessan, unies par leurs enfants" /></label>
            <label className="sm:col-span-2 text-sm">Message<textarea rows={3} className={field} value={inv.message} onChange={set("message")} /></label>
            <label className="sm:col-span-2 text-sm">Dress code<input className={field} value={inv.dress} onChange={set("dress")} /></label>
          </EditorPanel>
          <h2 className="pt-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground" data-testid="editor-group">2 · Apparence</h2>
          <EditorPanel icon="✦" title="Modèle Élite (cinématique)" className="space-y-3" defaultOpen={false}>
            <p className="text-xs text-muted-foreground">Vos invités verront l'enveloppe animée, puis vos prénoms, date, lieu et programme réels, avec le formulaire de réponse.</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setInv({ ...inv, elite: undefined })} className={`rounded-full border px-4 py-1.5 text-sm ${!inv.elite ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>Aucun</button>
              {ELITE.map((m) => (
                <Button key={m.id} variant={inv.elite === m.id ? "default" : "outline"} onClick={() => setInv(selectInvitationModel(inv, { elite: m.id }))}
                  className="rounded-full px-4">{m.name}</Button>
              ))}
            </div>
          </EditorPanel>

          <EditorPanel icon="🎬" title="Décor animé (vidéo)" className="space-y-3" defaultOpen={false}>
            <p className="text-xs text-muted-foreground">Importez votre vidéo : elle boucle derrière toute l'invitation, y compris le RSVP et le livre d'or. Vos textes restent nets et modifiables.</p>
            {inv.elite && <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">Le lecteur Élite garde son propre décor cinématique. Pour voir votre vidéo, choisissez « Aucun » dans « Modèle Élite ».</p>}
            <VideoUpload id={inv.id} ownerKey={ownerKey} value={inv.video}
              onChange={(video) => setInv((v) => ({ ...v, video: video ?? undefined }))} />
          </EditorPanel>

          <AmbianceGenerator eventType={inv.type} theme={inv.theme} value={inv.ambiance}
            onChange={(a) => setInv((v) => ({ ...v, ambiance: a }))} />
          <MyColors key={inv.type} eventType={inv.type} value={inv.ambiance} base={inv.tpl ? TEMPLATE_BY_ID[inv.tpl]?.ambiance : undefined}
            onChange={(a) => setInv((v) => ({ ...v, ambiance: a }))} />
          {inv.id && ownerKey && (
            <FabricScanner fabric={inv.fabric} base={inv.tpl ? TEMPLATE_BY_ID[inv.tpl]?.ambiance : undefined}
              upload={async (data) => { if (!inv.id) return null; const r = await upload({ data: { id: inv.id, key: ownerKey, type: "image/jpeg", data } }); return r.ok ? r.url : null; }}
              onAmbiance={(a) => setInv((v) => ({ ...v, ambiance: a }))}
              onFabric={(f) => setInv((v) => ({ ...v, fabric: f }))} />
          )}
          {inv.id && ownerKey && <CoverGenerator inv={inv} ownerKey={ownerKey} onChange={(c) => setInv((v) => ({ ...v, cover: c }))} />}
          <h2 className="pt-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground" data-testid="editor-group">3 · Contenu</h2>

          <EditorPanel icon="🥂" title="Réception" className="grid gap-4 sm:grid-cols-2" shown={!isHidden(inv, "reception")} onShown={(v) => toggle("reception", v)}>
            <label className="text-sm">Lieu de la réception<input className={field} value={inv.receptionPlace ?? ""} onChange={set("receptionPlace")} placeholder="Salle des fêtes…" /></label>
            <label className="text-sm">Adresse de la réception<input className={field} value={inv.receptionAddress ?? ""} onChange={set("receptionAddress")} /></label>
          </EditorPanel>

          <EditorPanel icon="📷" title="Galerie photos" className="space-y-3" shown={!isHidden(inv, "photos")} onShown={(v) => toggle("photos", v)}>
            <p className="text-xs text-muted-foreground">Chargez vos photos depuis votre téléphone ou collez leur adresse. Dans les modèles Atelier, Kraft et Instant Polaroid, elles s'affichent façon Polaroid. Sans photo, la galerie disparaît de l'invitation.</p>
            {(inv.photos ?? []).map((url, i) => (
              <div key={i} className="flex gap-2">
                <input className={field} value={url} placeholder="https://…/photo.jpg"
                  onChange={(e) => setInv({ ...inv, photos: (inv.photos ?? []).map((x, j) => (j === i ? e.target.value : x)) })} />
                <button aria-label="Supprimer la photo" className="px-2 text-muted-foreground"
                  onClick={() => setInv({ ...inv, photos: (inv.photos ?? []).filter((_, j) => j !== i) })}>✕</button>
              </div>
            ))}
            <button className="rounded-full border px-4 py-1.5 text-sm"
              onClick={() => setInv({ ...inv, photos: [...(inv.photos ?? []), ""] })}>+ Ajouter une adresse</button>
            <label className="ml-2 inline-flex cursor-pointer rounded-full bg-primary px-4 py-1.5 text-sm text-primary-foreground">
              📷 Charger mes photos
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
                onChange={(e) => { void addFiles(e.target.files); e.target.value = ""; }} />
            </label>
            {uploading && <p role="status" className="text-xs text-muted-foreground">{uploading}</p>}
          </EditorPanel>

          <EditorPanel icon="🕰" title="Déroulement du jour J" className="space-y-3" shown={!isHidden(inv, "program")} onShown={(v) => toggle("program", v)}>
            {inv.program.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input type="time" className={`${field} w-32`} value={s.time}
                  onChange={(e) => setInv({ ...inv, program: inv.program.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} />
                <input className={field} value={s.label} placeholder="Étape (ex. Dîner)"
                  onChange={(e) => setInv({ ...inv, program: inv.program.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                <button aria-label="Supprimer l'étape" className="px-2 text-muted-foreground"
                  onClick={() => setInv({ ...inv, program: inv.program.filter((_, j) => j !== i) })}>✕</button>
              </div>
            ))}
            <button className="rounded-full border px-4 py-1.5 text-sm"
              onClick={() => setInv({ ...inv, program: [...inv.program, { time: "", label: "" }] })}>+ Ajouter une étape</button>
          </EditorPanel>

          <EditorPanel icon="🎵" title="Musique de fond" className="space-y-3" defaultOpen={false}>
            <p className="text-xs text-muted-foreground">
              Importez votre musique depuis votre appareil ou collez un lien audio ou YouTube.
            </p>
            <MusicAdvisor eventType={inv.type} />
            <MusicUpload id={inv.id} ownerKey={ownerKey}
              onUploaded={(url) => setInv((v) => ({ ...v, music: { enabled: true, url, volume: v.music?.volume ?? 0.25 } }))} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={inv.music?.enabled ?? false}
                onChange={(e) => setInv({ ...inv, music: { enabled: e.target.checked, url: inv.music?.url ?? "", volume: inv.music?.volume ?? 0.25 } })} />
              Activer la musique
            </label>
            {inv.music?.enabled && (
              <>
                <label className="block text-sm">Adresse de la piste (fichier MP3/OGG ou lien YouTube)
                  <input className={field} value={inv.music.url} placeholder="https://…/piano-doux.mp3 ou https://youtube.com/watch?v=…"
                    onChange={(e) => setInv({ ...inv, music: { enabled: true, volume: inv.music?.volume ?? 0.25, url: e.target.value } })} />
                </label>
                {parseYouTubeId(inv.music.url) && (
                  <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                    Lien YouTube reconnu : un mini-lecteur visible s'affichera en bas de l'invitation
                    (YouTube interdit de masquer ses vidéos). N'utilisez qu'une musique dont vous
                    avez les droits — par exemple une piste de la YouTube Audio Library.
                  </p>
                )}
                <label className="block text-sm">Volume initial — {Math.round((inv.music.volume ?? 0.25) * 100)} %
                  <input type="range" min={5} max={100} value={Math.round((inv.music.volume ?? 0.25) * 100)}
                    aria-label="Volume initial de la musique"
                    onChange={(e) => setInv({ ...inv, music: { ...inv.music, enabled: true, url: inv.music?.url ?? "", volume: Number(e.target.value) / 100 } })}
                    className="w-full accent-[oklch(0.52_0.1_12)]" />
                </label>
                {inv.music.url.trim() ? (
                  parseYouTubeId(inv.music.url) ? (
                    <iframe
                      title="Préécoute de la piste YouTube"
                      src={`https://www.youtube-nocookie.com/embed/${parseYouTubeId(inv.music.url)}`}
                      className="aspect-video w-full rounded-md"
                      allow="encrypted-media; picture-in-picture"
                      loading="lazy"
                    />
                  ) : (
                    <audio controls preload="none" src={inv.music.url} className="w-full">Préécoute de la piste</audio>
                  )
                ) : (
                  <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                    Aucune piste configurée : le lecteur restera masqué sur l'invitation.
                  </p>
                )}
              </>
            )}
          </EditorPanel>

          <EditorPanel icon="✅" title="Confirmation de présence (RSVP)" className="space-y-3" shown={!isHidden(inv, "rsvp")} onShown={(v) => toggle("rsvp", v)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">Date limite de réponse<input type="date" className={field} value={inv.rsvpDeadline ?? ""} onChange={set("rsvpDeadline")} /></label>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" checked={inv.allowGuests ?? false}
                  onChange={(e) => setInv({ ...inv, allowGuests: e.target.checked })} />
                Autoriser les accompagnants
              </label>
            </div>
            <p className="rounded-xl bg-muted px-4 py-3 text-xs text-muted-foreground">
              ⓘ Vos invités confirment directement sur l'invitation. Retrouvez leurs réponses dans « Liste des invités ».
            </p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!isHidden(inv, "guestbook")} onChange={(e) => toggle("guestbook", e.target.checked)} />
              Afficher le livre d'or (messages des invités)
            </label>
          </EditorPanel>

          <EditorPanel icon="🎁" title="Enveloppe digitale" className="space-y-3" shown={!isHidden(inv, "gift")} onShown={(v) => toggle("gift", v)}>
            <label className="block text-sm">Message<textarea rows={2} className={field} value={inv.giftNote} onChange={set("giftNote")} /></label>
            {inv.payments.map((p, i) => {
              const upd = (k: keyof typeof p, v: string) =>
                setInv({ ...inv, payments: inv.payments.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
              return (
                <div key={i} className="grid gap-2 rounded-md border bg-card p-3 sm:grid-cols-[150px_1fr_1fr_auto]">
                  <select className={field} value={p.provider} onChange={(e) => upd("provider", e.target.value)}>
                    {PROVIDERS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                  <input className={field} value={p.number} placeholder="Numéro ou RIB" onChange={(e) => upd("number", e.target.value)} />
                  <input className={field} value={p.holder} placeholder="Titulaire" onChange={(e) => upd("holder", e.target.value)} />
                  <button aria-label="Supprimer" className="px-2 text-muted-foreground"
                    onClick={() => setInv({ ...inv, payments: inv.payments.filter((_, j) => j !== i) })}>✕</button>
                </div>
              );
            })}
            <button className="rounded-full border px-4 py-1.5 text-sm"
              onClick={() => setInv({ ...inv, payments: [...inv.payments, { provider: "Wave", number: "", holder: "" }] })}>+ Ajouter un moyen</button>
          </EditorPanel>

          <h2 className="pt-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground" data-testid="editor-group">4 · Partage</h2>
          <EditorPanel icon="💌" title="Partager" className="space-y-3">
            <label className="text-sm">Nom de l'invité (facultatif, affiché sur l'enveloppe)
              <input className={field} value={guest} onChange={(e) => setGuest(e.target.value)} placeholder="M. et Mme Traoré" />
            </label>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button disabled={saving} onClick={() => void share()} className="h-auto rounded-full px-6 py-2.5">
                {saving ? "Sauvegarde…" : copied ? "Lien copié ✓" : "Copier le lien"}
              </Button>
              <Button variant="outline" disabled={saving} onClick={() => void save()} className="h-auto rounded-full px-6 py-2.5">Sauvegarder</Button>
              <Link to="/invitation" search={{ d: code, n: guest || undefined }} className="rounded-full border px-6 py-2.5 text-sm">
                Tester comme un invité
              </Link>
            </div>
            {shortLink && shortLink.code === code && shortLink.guest === guest && (
              <p className="mt-3 break-all rounded-md border bg-background px-3 py-2 text-sm">
                Lien unique à envoyer : <a href={shortLink.url} target="_blank" rel="noreferrer" className="font-medium text-primary underline" data-testid="short-link">{shortLink.url}</a>
              </p>
            )}
            {!user && <p className="text-xs text-muted-foreground">Aucun compte requis. Conservez le lien de suivi et la clé de votre invitation sur cet appareil ; vous pourrez créer un compte plus tard pour les retrouver.</p>}
          </EditorPanel>
          {inv.id && ownerKey && (
            <section className="rounded-xl border bg-card p-5">
              <h3 className="text-lg">Suivi des réponses &amp; impression</h3>
              <p className="mt-1 text-sm text-muted-foreground">Gardez ce lien secret : il affiche les confirmations et le livre d'or de vos invités.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link to="/reponses" search={{ i: inv.id, k: ownerKey, q: "", status: "all" }} onClick={() => void save()} className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">Liste des invités</Link>
                <Link to="/imprimer" search={{ d: code, pdf: "1" }} onClick={() => void save()} className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">📄 Imprimer la carte A4 (ou l'enregistrer en PDF)</Link>
                <Link to="/imprimer" search={{ d: code }} onClick={() => void save()} className="rounded-full border px-5 py-2.5 text-sm">Invitation complète à imprimer (A4)</Link>
                <Link to="/gabarits" search={{ d: code, theme: inv.theme }} className="rounded-full border px-5 py-2.5 text-sm">Gabarit papier épais</Link>
                <Link to="/video" search={{ d: code }} className="rounded-full border px-5 py-2.5 text-sm">Créer la vidéo diaporama (Stories)</Link>
              </div>
              {inv.elite && <EliteVideoExport inv={inv} />}
            </section>
          )}
        </main>

        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <LivePreview code={code} />
        </aside>
      </div>
      <div className="h-20 lg:hidden" aria-hidden />
      {saved && <p role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-xs text-background shadow-lg">{saved}</p>}
      <nav aria-label="Actions rapides" className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 gap-1 rounded-2xl border bg-card/95 p-1.5 shadow-lg backdrop-blur lg:hidden">
        {([["✎", "Modifier", openMenu], ["◉", "Aperçu", () => setPreview(true)], ["✓", "Sauver", save], ["↺", "Réinitialiser", reinit], ["←", "Quitter", quit]] as const).map(([i, l, f]) => (
          <button key={l} type="button" onClick={() => void f()}
            className={`flex flex-col items-center rounded-xl py-2 text-[0.65rem] transition active:scale-95 ${l === "Sauver" ? "bg-primary text-primary-foreground" : ""}`}>
            <span aria-hidden className="text-base leading-none">{i}</span>{l}
          </button>
        ))}
      </nav>
      {menu && (
        <div role="dialog" aria-modal="true" aria-label="Aller à une section" className="fixed inset-0 z-50 flex items-end bg-foreground/30 lg:hidden" onClick={() => setMenu(null)}>
          <div className="w-full rounded-t-2xl bg-card p-4 pb-6" onClick={(e) => e.stopPropagation()}>
            <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Modifier…</p>
            <div className="grid grid-cols-2 gap-2">
              {menu.map((m) => (
                <button key={m.label} type="button" className="rounded-lg border px-3 py-3 text-left text-sm"
                  onClick={() => { setMenu(null); m.el.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {preview && (
        <div role="dialog" aria-modal="true" aria-label="Aperçu de l'invitation"
          className="fixed inset-0 z-50 overflow-y-auto bg-background/95 p-5 backdrop-blur lg:hidden">
          <div className="mx-auto max-w-sm">
            <button type="button" onClick={() => setPreview(false)}
              className="mb-4 ml-auto block rounded-full border bg-card px-4 py-2 text-sm">
              Fermer ✕
            </button>
            <LivePreview code={code} tall />
          </div>
        </div>
      )}
    </div>
  );
}
