import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bell, CheckCheck, Copy, Check, History, Image as ImageIcon, MessageCircle, Send, Trash2, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GuestEmailButton } from "@/components/GuestEmailButton";
import { addPlannedGuest, createOwnerGuestLink, markOwnerGuestSent, removePlannedGuest } from "@/lib/responses.functions";
import { addAccountGuest, createAccountGuestLink, markAccountGuestSent, removeAccountGuest } from "@/lib/account.functions";
import { downloadStory } from "@/lib/story-image";
import { GUEST_GROUPS, eventLabel, groupSummaries, guestStatus, newGuestActivity, personalInviteText, whatsappInviteUrl, whatsappStage, type GuestEvent } from "@/lib/guest-planning";

export type PlannerRsvp = { id: string; name: string; attending: boolean; guests: number; note: string; created_at: string; phone: string; max_guests: number; responded: boolean; group_name: string; welcome: string };
export type PlannerEntry = { id: string; name: string; message: string; created_at: string; group_name: string };

const field = "mt-1 h-10 w-full rounded-md border bg-background px-3";

function useGuestFns(ownerKey?: string | undefined) {
  const ownerAdd = useServerFn(addPlannedGuest), accAdd = useServerFn(addAccountGuest);
  const ownerDel = useServerFn(removePlannedGuest), accDel = useServerFn(removeAccountGuest);
  const ownerLink = useServerFn(createOwnerGuestLink), accLink = useServerFn(createAccountGuestLink);
  const ownerSent = useServerFn(markOwnerGuestSent), accSent = useServerFn(markAccountGuestSent);
  return {
    sent: (id: string, rsvpId: string, channel: "whatsapp" | "copie" | "manuel" | "email") => ownerKey ? ownerSent({ data: { id, key: ownerKey, rsvpId, channel } }) : accSent({ data: { id, rsvpId, channel } }),
    add: (d: { id: string; name: string; phone: string; maxGuests: number; group: string; welcome: string }) => ownerKey ? ownerAdd({ data: { ...d, key: ownerKey } }) : accAdd({ data: d }),
    remove: (id: string, rsvpId: string) => ownerKey ? ownerDel({ data: { id, key: ownerKey, rsvpId } }) : accDel({ data: { id, rsvpId } }),
    link: (id: string, rsvpId: string) => ownerKey ? ownerLink({ data: { id, key: ownerKey, rsvpId } }) : accLink({ data: { id, rsvpId } }),
  };
}

export function AddGuestForm({ id, ownerKey, onDone }: { id: string; ownerKey?: string | undefined; onDone: () => void }) {
  const fns = useGuestFns(ownerKey);
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [max, setMax] = useState(1); const [group, setGroup] = useState("Famille"); const [welcome, setWelcome] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  return <form className="grid gap-3 rounded-md border p-4 sm:grid-cols-2" onSubmit={async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    const r = await fns.add({ id, name: name.trim(), phone: phone.trim(), maxGuests: max, group, welcome: welcome.trim() }).catch(() => ({ ok: false }));
    setBusy(false);
    if (!r.ok) { setError("L’invité n’a pas pu être ajouté."); return; }
    setName(""); setPhone(""); setMax(1); setWelcome(""); onDone();
  }}>
    <label className="text-sm">Nom de l’invité<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
    <label className="text-sm">WhatsApp (avec indicatif, facultatif)<input inputMode="tel" placeholder="+225 07 00 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9+ ]/g, ""))} className={field} /></label>
    <label className="text-sm">Groupe<select value={group} onChange={(e) => setGroup(e.target.value)} className={field}>{GUEST_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></label>
    <label className="text-sm">Accompagnants autorisés<select value={max} onChange={(e) => setMax(Number(e.target.value))} className={field}>{[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n === 0 ? "Seul(e)" : `+${n}`}</option>)}</select></label>
    <label className="text-sm sm:col-span-2">Message d’accueil personnalisé (facultatif)<textarea rows={2} maxLength={300} value={welcome} onChange={(e) => setWelcome(e.target.value)} placeholder={`Ex. : Chère tante ${name || "Awa"}, ta présence compte énormément pour nous !`} className="mt-1 w-full rounded-md border bg-background px-3 py-2" /></label>
    <div className="sm:col-span-2"><Button type="submit" disabled={busy}><UserPlus /> {busy ? "Ajout…" : "Ajouter au carnet"}</Button></div>
    {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
  </form>;
}

export function GuestRowActions({ id, ownerKey, guest, title, onRemoved, onSent, wasSent }: { id: string; ownerKey?: string | undefined; guest: PlannerRsvp; title: string; onRemoved: () => void; onSent?: () => void; wasSent?: boolean }) {
  const fns = useGuestFns(ownerKey);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [copied, setCopied] = useState(false);
  const pending = guestStatus(guest) === "pending";
  const message = async () => {
    const r = await fns.link(id, guest.id);
    const url = `${window.location.origin}/i/${id}?g=${r.token}`;
    return { url, text: personalInviteText(guest.name, title, url, guest.welcome) };
  };
  const copy = async () => {
    setBusy(true); setError("");
    try { const { text } = await message(); await navigator.clipboard.writeText(text); await fns.sent(id, guest.id, "copie").catch(() => null); onSent?.(); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { setError("La copie a échoué. Réessayez."); } finally { setBusy(false); }
  };
  const send = async () => {
    const w = window.open("", "_blank");
    setBusy(true); setError("");
    try { const { url } = await message(); const wa = whatsappInviteUrl(guest.phone, guest.name, title, url, guest.welcome); if (w) w.location.href = wa; else window.location.href = wa; await fns.sent(id, guest.id, "whatsapp").catch(() => null); onSent?.(); }
    catch { w?.close(); setError("Le lien n’a pas pu être préparé."); } finally { setBusy(false); }
  };
  return <div className="flex flex-wrap items-center gap-2">
    <Button size="sm" variant="outline" onClick={() => void copy()} disabled={busy}>{copied ? <Check /> : <Copy />} {copied ? "Message copié" : "Copier le lien personnel"}</Button>
    {guest.phone && <Button size="sm" onClick={() => void send()} disabled={busy}><MessageCircle /> {pending ? "Envoyer sur WhatsApp" : "Renvoyer sur WhatsApp"}</Button>}
    {!wasSent && pending && <Button size="sm" variant="ghost" disabled={busy} onClick={async () => { setBusy(true); const r = await fns.sent(id, guest.id, "manuel").catch(() => ({ ok: false })); setBusy(false); if (r.ok) onSent?.(); else setError("Statut non enregistré."); }}><Send /> Marquer comme envoyé</Button>}
    {pending && <Button size="sm" variant="ghost" aria-label={`Retirer ${guest.name}`} onClick={async () => { if (!confirm(`Retirer ${guest.name} du carnet ?`)) return; const r = await fns.remove(id, guest.id); if (r.ok) onRemoved(); else setError("Suppression impossible."); }}><Trash2 /></Button>}
    {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
  </div>;
}

const STATUS_LABEL = { yes: "Présent(e)", no: "Absent(e)", pending: "En attente" } as const;
const GROUP_LABEL = { complete: "Toutes les réponses reçues", partial: "Réponses partielles", waiting: "En attente" } as const;

/** Carnet d'invités complet : ajout, groupes, statuts, liens personnels, livre d'or groupé. */
const STAGE_LABEL = { not_sent: "Pas encore envoyé", sent: "Envoyé", opened: "Ouvert", responded: "Répondu" } as const;

function fmt(d: string) { return new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }

/** Notifications dans l'app : nouvelles ouvertures, réponses et messages depuis la dernière visite. */
function ActivityAlerts({ id, events, rsvps }: { id: string; events: GuestEvent[]; rsvps: PlannerRsvp[] }) {
  const storageKey = `ecf-activity-seen-${id}`;
  const [seen, setSeen] = useState<string | null | undefined>(undefined);
  useEffect(() => { setSeen(localStorage.getItem(storageKey)); }, [storageKey]);
  if (seen === undefined) return null;
  const fresh = newGuestActivity(events, seen);
  const names = new Map(rsvps.map((r) => [r.id, r.name]));
  const markRead = () => { const now = events[0]?.created_at ?? new Date().toISOString(); localStorage.setItem(storageKey, now); setSeen(now); };
  if (fresh.length === 0) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Bell className="size-4" /> Aucune nouvelle activité. La page se met à jour toute seule.</p>;
  return <section role="status" aria-live="polite" className="space-y-3 rounded-md border border-primary/40 bg-primary/5 p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 font-medium"><Bell className="size-4 text-primary" /> {fresh.length} nouvelle{fresh.length > 1 ? "s" : ""} activité{fresh.length > 1 ? "s" : ""}</p><Button size="sm" variant="outline" onClick={markRead}><CheckCheck /> Tout marquer comme lu</Button></div>
    <ul className="space-y-1 text-sm">{fresh.slice(0, 8).map((e) => <li key={e.id}><span className="font-medium">{e.rsvp_id ? names.get(e.rsvp_id) ?? "Un invité" : e.kind === "guestbook" ? e.detail || "Un invité" : "Un invité"}</span> — {eventLabel(e).toLocaleLowerCase("fr")} <span className="text-xs text-muted-foreground">· {fmt(e.created_at)}</span></li>)}</ul>
  </section>;
}

export function GuestBookPanel({ id, ownerKey, title, rsvps, guestbook, events = [], onChange }: { id: string; ownerKey?: string | undefined; title: string; rsvps: PlannerRsvp[]; guestbook: PlannerEntry[]; events?: GuestEvent[]; onChange: () => void }) {
  const [storyBusy, setStoryBusy] = useState(false);
  const byGuest = (rid: string) => events.filter((e) => e.rsvp_id === rid);
  const sentCount = rsvps.filter((r) => whatsappStage(byGuest(r.id), r.responded) !== "not_sent").length;
  const [q, setQ] = useState(""); const [status, setStatus] = useState("all"); const [group, setGroup] = useState("all");
  const groups = groupSummaries(rsvps);
  const yes = rsvps.filter((r) => guestStatus(r) === "yes");
  const pending = rsvps.filter((r) => guestStatus(r) === "pending").length;
  const rows = rsvps.filter((r) => r.name.toLocaleLowerCase("fr").includes(q.toLocaleLowerCase("fr")) && (status === "all" || guestStatus(r) === status) && (group === "all" || (r.group_name || "Sans groupe") === group));
  const bookGroups = [...new Set(guestbook.map((g) => g.group_name || ""))];
  return <div className="space-y-8">
    <ActivityAlerts id={id} events={events} rsvps={rsvps} />
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4" aria-label="Story WhatsApp">
      <div><p className="flex items-center gap-2 font-medium"><ImageIcon className="size-4 text-primary" /> Statut WhatsApp & story</p><p className="mt-1 text-sm text-muted-foreground">Visuel vertical à publier en statut WhatsApp ou story Instagram. {sentCount}/{rsvps.length} invitation{rsvps.length > 1 ? "s" : ""} envoyée{rsvps.length > 1 ? "s" : ""}.</p></div>
      <Button disabled={storyBusy} onClick={async () => { setStoryBusy(true); try { await downloadStory(title, `${window.location.origin}/i/${id}`); } finally { setStoryBusy(false); } }}><ImageIcon /> {storyBusy ? "Préparation…" : "Créer le visuel story"}</Button>
    </section>
    <dl className="grid grid-cols-2 gap-4 border-y py-5 sm:grid-cols-5">{[["Invités", rsvps.length], ["En attente", pending], ["Présents", yes.length], ["Absents", rsvps.length - yes.length - pending], ["Personnes confirmées", yes.reduce((n, r) => n + 1 + r.guests, 0)]].map(([l, v]) => <div key={l}><dd className="text-3xl font-semibold tabular-nums">{v}</dd><dt className="mt-1 text-xs text-muted-foreground">{l}</dt></div>)}</dl>

    <section className="space-y-3" aria-label="Ajouter un invité"><h2 className="text-2xl">Ajouter un invité</h2><p className="text-sm text-muted-foreground">Rangez chaque invité dans un groupe, fixez ses places et préparez un mot d’accueil qui s’affichera dans son invitation.</p><AddGuestForm id={id} ownerKey={ownerKey} onDone={onChange} /></section>

    {groups.length > 0 && <section className="space-y-3" aria-label="Statut par groupe"><h2 className="text-2xl">Par groupe</h2><ul className="grid gap-3 sm:grid-cols-3">{groups.map((g) => <li key={g.group}><button type="button" onClick={() => setGroup(group === g.group ? "all" : g.group)} className={`w-full rounded-md border p-4 text-left ${group === g.group ? "border-primary" : ""}`}><p className="flex items-center gap-2 font-medium"><Users className="size-4 text-primary" /> {g.group}</p><p className="mt-1 text-xs text-muted-foreground">{GROUP_LABEL[g.status]}</p><p className="mt-2 text-sm">{g.yes} présent{g.yes > 1 ? "s" : ""} · {g.no} absent{g.no > 1 ? "s" : ""} · {g.pending} en attente</p><p className="text-xs text-muted-foreground">{g.people} personne{g.people > 1 ? "s" : ""} confirmée{g.people > 1 ? "s" : ""}</p></button></li>)}</ul></section>}

    <section className="space-y-4" aria-label="Liste des invités">
      <h2 className="text-2xl">Invités et réponses</h2>
      <div className="flex flex-wrap gap-3"><input aria-label="Rechercher un invité" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un nom…" className="h-10 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm" />
        <select aria-label="Filtrer par statut" value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm"><option value="all">Tous les statuts</option><option value="pending">En attente</option><option value="yes">Présents</option><option value="no">Absents</option></select>
        <select aria-label="Filtrer par groupe" value={group} onChange={(e) => setGroup(e.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm"><option value="all">Tous les groupes</option>{groups.map((g) => <option key={g.group}>{g.group}</option>)}</select></div>
      {rows.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">{rsvps.length ? "Aucun invité ne correspond." : "Aucun invité pour le moment."}</p> : <ul className="divide-y border-y">{rows.map((r) => { const st = guestStatus(r); const tl = byGuest(r.id); const stage = whatsappStage(tl, r.responded); return <li key={r.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-4"><div className="min-w-0"><p className="break-words font-medium">{r.name}</p><p className="mt-1 text-xs text-muted-foreground">{r.group_name || "Sans groupe"} · {1 + r.max_guests} place{r.max_guests ? "s" : ""} prévue{r.max_guests ? "s" : ""}{st === "yes" && r.guests > 0 ? ` · venu avec ${r.guests}` : ""}{r.phone ? ` · ${r.phone}` : ""}</p></div><div className="flex flex-col items-end gap-1 self-start"><span className={`rounded-sm px-2 py-1 text-xs font-medium ${st === "yes" ? "bg-primary/10 text-primary" : st === "pending" ? "border" : "bg-muted text-muted-foreground"}`}>{STATUS_LABEL[st]}</span><span className="flex items-center gap-1 text-xs text-muted-foreground"><MessageCircle className="size-3" /> {STAGE_LABEL[stage]}</span></div>{r.welcome && <p className="col-span-2 break-words text-xs text-muted-foreground">Accueil : « {r.welcome} »</p>}{r.note && <p className="col-span-2 break-words text-sm italic">« {r.note} »</p>}<div className="col-span-2 space-y-2"><GuestRowActions id={id} ownerKey={ownerKey} guest={r} title={title} onRemoved={onChange} onSent={onChange} wasSent={stage !== "not_sent"} /><GuestEmailButton id={id} ownerKey={ownerKey} rsvpId={r.id} name={r.name} title={title} welcome={r.welcome} onSent={onChange} /><details className="text-sm"><summary className="flex cursor-pointer items-center gap-1 text-muted-foreground"><History className="size-4" /> Chronologie ({tl.length + 1})</summary><ol className="mt-2 space-y-1 border-l pl-4">{[...tl].reverse().map((e) => <li key={e.id}><span className="text-xs text-muted-foreground">{fmt(e.created_at)}</span> — {eventLabel(e)}</li>)}<li><span className="text-xs text-muted-foreground">{fmt(r.created_at)}</span> — {r.responded ? "Réponse reçue" : "Ajouté au carnet"}</li></ol></details></div></li>; })}</ul>}
    </section>

    <section className="space-y-4"><h2 className="text-2xl">Livre d’or ({guestbook.length})</h2>{guestbook.length === 0 ? <p className="text-sm text-muted-foreground">Aucun message pour l’instant.</p> : bookGroups.map((bg) => <div key={bg || "-"} className="space-y-2">{bookGroups.length > 1 && <h3 className="text-sm font-medium text-muted-foreground">{bg ? `Au nom du groupe ${bg}` : "Messages individuels"}</h3>}<ul className="divide-y">{guestbook.filter((g) => (g.group_name || "") === bg).map((g) => <li key={g.id} className="py-4"><p className="break-words font-serif text-xl italic">« {g.message} »</p><p className="mt-2 text-xs text-muted-foreground">— {g.name}{g.group_name ? ` (pour ${g.group_name})` : ""}</p></li>)}</ul></div>)}</section>
  </div>;
}
