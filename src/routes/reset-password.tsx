import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/AccountProvider";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Nouveau mot de passe — ECF Invitations IA" }, { name: "description", content: "Choisissez un nouveau mot de passe pour retrouver votre compte et vos invitations ECF." }, { property: "og:title", content: "Récupérer votre compte — ECF" }, { property: "og:description", content: "Réinitialisation sécurisée du mot de passe de votre compte ECF." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const { recovery } = useAccount();
  const [valid, setValid] = useState(false);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const recoveryLink = params.get("type") === "recovery" || recovery;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) { setValid(recoveryLink && !!data.user); setReady(true); } });
    return () => { active = false; };
  }, [recovery]);
  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-md space-y-6 px-5 py-12"><h1 className="text-3xl">Nouveau mot de passe</h1>{!ready ? <p>Vérification du lien…</p> : done ? <><p role="status">Votre mot de passe a été modifié.</p><Button asChild><Link to="/espace">Retrouver mes invitations</Link></Button></> : !valid ? <><p role="alert">Ce lien de récupération est invalide ou a expiré. Demandez un nouveau lien.</p><Button asChild><Link to="/auth">Retour à la connexion</Link></Button></> : <form className="space-y-5" onSubmit={async e => {
    e.preventDefault(); setError("");
    if (password !== confirmation) { setError("Les deux mots de passe doivent être identiques."); return; }
    setBusy(true);
    try { const { error: updateError } = await supabase.auth.updateUser({ password }); if (updateError) setError("Le mot de passe n’a pas pu être modifié. Demandez un nouveau lien."); else setDone(true); }
    catch { setError("Connexion indisponible. Réessayez."); } finally { setBusy(false); }
  }}>{[["Nouveau mot de passe", password, setPassword], ["Confirmer le mot de passe", confirmation, setConfirmation]].map(([label, value, setter]) => <label key={String(label)} className="block text-sm">{String(label)}<input type="password" autoComplete="new-password" required minLength={8} value={String(value)} onChange={e => { if (typeof setter === "function") setter(e.target.value); }} className="mt-2 h-11 w-full rounded-md border bg-card px-3" /></label>)}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button className="w-full" type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le mot de passe"}</Button></form>}</main></div>;
}