import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createAccountGuestLink } from "@/lib/account.functions";
import { createOwnerGuestLink } from "@/lib/responses.functions";
import { guestEmailDraft } from "@/lib/guest-link";

export function GuestEmailButton({ id, rsvpId, name, title, ownerKey }: { id: string; rsvpId: string; name: string; title: string; ownerKey?: string | undefined }) {
  const accountLink = useServerFn(createAccountGuestLink);
  const ownerLink = useServerFn(createOwnerGuestLink);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  return <div className="w-full"><Button variant="outline" size="sm" onClick={() => setOpen(!open)}><Mail /> E-mail à {name}</Button>{open && <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={async e => {
    e.preventDefault(); setBusy(true); setError(""); setDraft("");
    try {
      const result = ownerKey ? await ownerLink({ data: { id, key: ownerKey, rsvpId } }) : await accountLink({ data: { id, rsvpId } });
      const url = `${window.location.origin}/i/${id}?g=${result.token}`;
      setDraft(guestEmailDraft(email, result.name, title, url));
    } catch { setError("Le lien n’a pas pu être préparé. Réessayez."); } finally { setBusy(false); }
  }}><label className="min-w-0 flex-1 text-sm">Adresse e-mail de {name}<input type="email" required value={email} onChange={e => { setEmail(e.target.value); setDraft(""); }} className="mt-1 h-10 w-full rounded-md border bg-background px-3" /></label><Button type="submit" disabled={busy}>{busy ? "Préparation…" : "Préparer l’e-mail"}</Button>{draft && <Button asChild variant="outline"><a href={draft}><Mail /> Ouvrir ma messagerie</a></Button>}<p className="w-full text-xs text-muted-foreground">Envoi depuis votre messagerie · lien personnel valable 30 jours.</p>{error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}</form>}</div>;
}