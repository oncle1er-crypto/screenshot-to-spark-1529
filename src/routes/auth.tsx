import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAccount } from "@/components/AccountProvider";
import { needsEmailConfirmation } from "@/lib/auth-email";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { next?: "/creer" } => (s["next"] === "/creer" ? { next: "/creer" } : {}),
  head: () => ({ meta: [{ title: "Connexion — ECF Invitations IA" }, { name: "description", content: "Connectez-vous pour retrouver vos invitations et les réponses privées de vos invités." }, { property: "og:title", content: "Votre compte ECF Invitations IA" }, { property: "og:description", content: "Vos créations et vos invités dans votre espace personnel." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const { user } = useAccount();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [canResend, setCanResend] = useState(false);
  const [forgot, setForgot] = useState(false);
  const { next } = Route.useSearch();
  useEffect(() => { if (next) sessionStorage.setItem("ecf-auth-next", next); }, [next]);
  useEffect(() => {
    if (!user) return;
    const back = sessionStorage.getItem("ecf-auth-next") === "/creer";
    sessionStorage.removeItem("ecf-auth-next");
    void navigate({ to: back ? "/creer" : "/espace", replace: true });
  }, [user, navigate]);
  const oauth = async (provider: "google") => {
    setError(""); setBusy(true);
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` }); if (result.error) setError("La connexion n’a pas abouti. Réessayez."); } catch { setError("La connexion n’a pas abouti. Réessayez."); } finally { setBusy(false); }
  };
  const resend = async () => {
    if (!email || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: resendError } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: `${window.location.origin}/auth` } });
      if (resendError) setError("L’e-mail de confirmation n’a pas pu être renvoyé. Réessayez dans un instant.");
      else setNotice(`Un nouvel e-mail de confirmation a été envoyé à ${email}.`);
    } catch { setError("L’envoi a échoué. Réessayez dans un instant."); }
    finally { setBusy(false); }
  };
  return <div className="min-h-screen"><SiteHeader /><main className="mx-auto max-w-md px-5 py-12"><p className="text-xs uppercase text-primary">Espace personnel</p><h1 className="mt-3 text-3xl">{forgot ? "Mot de passe oublié" : signup ? "Créer votre compte" : "Connexion"}</h1>
    <div className="my-7 grid grid-cols-2 border-b"><Button variant="ghost" onClick={() => { setSignup(false); setForgot(false); setError(""); setNotice(""); setCanResend(false); }} aria-pressed={!signup}>Connexion</Button><Button variant="ghost" onClick={() => { setSignup(true); setForgot(false); setError(""); setNotice(""); setCanResend(false); }} aria-pressed={signup}>Créer un compte</Button></div>
    <form className="space-y-5" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError(""); setNotice("");
      try {
        if (forgot) {
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
          if (resetError) setError("Le lien n’a pas pu être envoyé. Réessayez dans un instant.");
          else setNotice("Si un compte correspond à cet e-mail, vous recevrez un lien pour choisir un nouveau mot de passe.");
          return;
        }
        const result = signup ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: name } } }) : await supabase.auth.signInWithPassword({ email, password });
        if (result.error) {
          if (!signup && needsEmailConfirmation(result.error)) {
            setCanResend(true);
            setError("Votre e-mail n’est pas encore confirmé. Renvoyez la confirmation ci-dessous, puis reconnectez-vous.");
          } else setError(signup ? "Création impossible. Vérifiez votre email et votre mot de passe, puis réessayez." : "Email ou mot de passe incorrect.");
          return;
        }
        if (signup && !result.data.session) { setCanResend(true); setNotice("Consultez votre boîte mail pour confirmer votre compte, puis connectez-vous."); }
        else await navigate({ to: "/espace" });
      } catch { setError("Connexion indisponible. Réessayez dans un instant."); } finally { setBusy(false); }
    }}>
      {signup && !forgot && <label className="block text-sm">Votre nom<input className="mt-2 h-11 w-full rounded-md border bg-card px-3" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} /></label>}
      <label className="block text-sm">Email<input type="email" className="mt-2 h-11 w-full rounded-md border bg-card px-3" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      {!forgot && <label className="block text-sm">Mot de passe<input type="password" className="mt-2 h-11 w-full rounded-md border bg-card px-3" autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      <Button type="submit" className="h-11 w-full" disabled={busy}>{busy ? "Patientez…" : forgot ? "Envoyer le lien de récupération" : signup ? "Créer mon compte" : "Se connecter"}</Button>
    </form>
    {canResend && <Button type="button" variant="outline" className="mt-3 h-11 w-full" disabled={busy || !email} onClick={() => void resend()}>Renvoyer l’e-mail de confirmation</Button>}
    {!signup && <Button variant="link" className="mt-3 px-0" disabled={busy} onClick={() => { setForgot(!forgot); setError(""); setNotice(""); setCanResend(false); }}>{forgot ? "Retour à la connexion" : "Mot de passe oublié ?"}</Button>}
    <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" /></div>
    <Button variant="outline" className="mb-3 h-11 w-full" disabled={busy} onClick={() => void oauth("google")}>Continuer avec Google</Button>
    <Button variant="link" asChild className="mt-6"><Link to="/">Retour à l’accueil</Link></Button>
  </main></div>;
}