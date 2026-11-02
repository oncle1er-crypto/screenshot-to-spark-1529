import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createAccountGuestLink, markAccountGuestSent } from "@/lib/account.functions";
import { createOwnerGuestLink, markOwnerGuestSent } from "@/lib/responses.functions";
import { emailInviteUrl } from "@/lib/guest-planning";

/** « Envoyer par e-mail » : comme WhatsApp, ouvre la messagerie avec le lien personnel et note l'envoi. */
export function GuestEmailButton({ id, rsvpId, name, title, ownerKey, welcome = "", onSent }: { id: string; rsvpId: string; name: string; title: string; ownerKey?: string | undefined; welcome?: string; onSent?: () => void }) {
  const accountLink = useServerFn(createAccountGuestLink), ownerLink = useServerFn(createOwnerGuestLink);
  const accSent = useServerFn(markAccountGuestSent), ownerSent = useServerFn(markOwnerGuestSent);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  return <div className="w-full"><Button variant="outline" size="sm" onClick={() => setOpen(!open)}><Mail /> Envoyer par e-mail</Button>{open && <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={async e => {
    e.preventDefault(); setBusy(true); setError(""); setDone(false);
    try {
      const result = ownerKey ? await ownerLink({ data: { id, key: ownerKey, rsvpId } }) : await accountLink({ data: { id, rsvpId } });
      const url = `${window.location.origin}/i/${id}?g=${result.token}`;
      window.location.href = emailInviteUrl(email, result.name || name, title, url, welcome);
      await (ownerKey ? ownerSent({ data: { id, key: ownerKey, rsvpId, channel: "email" } }) : accSent({ data: { id, rsvpId, channel: "email" } })).catch(() => null);
      setDone(true); onSent?.();
    } catch { setError("Le lien n’a pas pu être préparé. Réessayez."); } finally { setBusy(false); }
  }}><label className="min-w-0 flex-1 text-sm">Adresse e-mail de {name}<input type="email" required value={email} onChange={e => { setEmail(e.target.value); setDone(false); }} className="mt-1 h-10 w-full rounded-md border bg-background px-3" /></label><Button type="submit" disabled={busy}><Mail /> {busy ? "Préparation…" : "Envoyer"}</Button><p className="w-full text-xs text-muted-foreground">{done ? "Votre messagerie s’est ouverte avec le message prêt : il ne reste qu’à appuyer sur « Envoyer »." : "Le message d’accueil et le lien personnel (valable 30 jours) sont ajoutés automatiquement."}</p>{error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}</form>}</div>;
}
