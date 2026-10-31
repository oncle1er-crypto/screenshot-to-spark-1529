import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addPlannedGuest, createOwnerGuestLink, removePlannedGuest } from "@/lib/responses.functions";
import { whatsappInviteUrl } from "@/lib/guest-planning";

/** Formulaire d'ajout au carnet d'invités (avant envoi). */
export function AddGuestForm({ id, ownerKey, onDone }: { id: string; ownerKey: string; onDone: () => void }) {
  const add = useServerFn(addPlannedGuest);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [max, setMax] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <form className="grid gap-3 rounded-md border p-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end" onSubmit={async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    const r = await add({ data: { id, key: ownerKey, name: name.trim(), phone: phone.trim(), maxGuests: max } }).catch(() => ({ ok: false }));
    setBusy(false);
    if (!r.ok) { setError("L’invité n’a pas pu être ajouté."); return; }
    setName(""); setPhone(""); setMax(1); onDone();
  }}>
    <label className="text-sm">Nom de l’invité<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-10 w-full rounded-md border bg-background px-3" /></label>
    <label className="text-sm">WhatsApp (avec indicatif)<input inputMode="tel" placeholder="+225 07 00 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9+ ]/g, ""))} className="mt-1 h-10 w-full rounded-md border bg-background px-3" /></label>
    <label className="text-sm">Accompagnants<select value={max} onChange={(e) => setMax(Number(e.target.value))} className="mt-1 h-10 w-full rounded-md border bg-background px-3">{[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n === 0 ? "Seul(e)" : `+${n}`}</option>)}</select></label>
    <Button type="submit" disabled={busy}><UserPlus /> {busy ? "Ajout…" : "Ajouter"}</Button>
    {error && <p role="alert" className="text-sm text-destructive sm:col-span-4">{error}</p>}
  </form>;
}

/** Envoi WhatsApp avec lien personnel + suppression d'un invité prévu. */
export function GuestRowActions({ id, ownerKey, rsvpId, name, phone, title, pending, onRemoved }: { id: string; ownerKey: string; rsvpId: string; name: string; phone: string; title: string; pending: boolean; onRemoved: () => void }) {
  const link = useServerFn(createOwnerGuestLink);
  const remove = useServerFn(removePlannedGuest);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async () => {
    // Fenêtre ouverte immédiatement pour éviter le blocage des pop-ups.
    const w = window.open("", "_blank");
    setBusy(true); setError("");
    try {
      const r = await link({ data: { id, key: ownerKey, rsvpId } });
      const url = whatsappInviteUrl(phone, name, title, `${window.location.origin}/i/${id}?g=${r.token}`);
      if (w) w.location.href = url; else window.location.href = url;
    } catch { w?.close(); setError("Le lien n’a pas pu être préparé."); } finally { setBusy(false); }
  };
  return <div className="flex flex-wrap items-center gap-2">
    <Button size="sm" onClick={() => void send()} disabled={busy}><MessageCircle /> {busy ? "Préparation…" : pending ? "Envoyer sur WhatsApp" : "Renvoyer sur WhatsApp"}</Button>
    {pending && <Button size="sm" variant="ghost" aria-label={`Retirer ${name}`} onClick={async () => { if (!confirm(`Retirer ${name} du carnet ?`)) return; const r = await remove({ data: { id, key: ownerKey, rsvpId } }); if (r.ok) onRemoved(); else setError("Suppression impossible."); }}><Trash2 /></Button>}
    {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
  </div>;
}
