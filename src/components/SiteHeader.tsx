import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/AccountProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import logoEcf from "@/assets/logo-ecf-light-clean.png.asset.json";
import logoEcfDark from "@/assets/logo-ecf-dark-clean.png.asset.json";

export function SiteHeader() {
  const { user } = useAccount();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
        <Link to="/" aria-label="ECF Invitations — accueil" className="flex items-center">
          <img src={logoEcf.url} alt="ECF Invitations" width={1708} height={400} className="h-11 w-auto sm:h-14 dark:hidden" /><img src={logoEcfDark.url} alt="ECF Invitations" width={1708} height={400} className="hidden h-11 w-auto sm:h-14 dark:block" />
        </Link>
        <nav className="hidden gap-8 text-sm md:flex">
          <a href="/#modeles" className="hover:text-accent">Modèles</a>
          <a href="/#etapes" className="hover:text-accent">Fonctionnement</a>
          <a href="/#tarifs" className="hover:text-accent">Tarifs</a>
          <a href="/#faq" className="hover:text-accent">FAQ</a>
        </nav>
        <div className="flex shrink-0 items-center gap-1"><ThemeToggle /><Button asChild><Link to={user ? "/espace" : "/auth"}>{user ? "Mon espace" : "Connexion"}</Link></Button></div>
      </div>
    </header>
  );
}
