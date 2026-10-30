import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="font-display text-2xl">
          ECF <span className="text-gold-gradient italic">Invitations</span> <span className="text-xs font-sans tracking-widest text-muted-foreground">IA</span>
        </Link>
        <nav className="hidden gap-8 text-sm md:flex">
          <a href="/#modeles" className="hover:text-accent">Modèles</a>
          <a href="/#etapes" className="hover:text-accent">Fonctionnement</a>
          <a href="/#tarifs" className="hover:text-accent">Tarifs</a>
          <a href="/#faq" className="hover:text-accent">FAQ</a>
        </nav>
        <Link to="/modeles" className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground transition hover:opacity-90">
          Créer
        </Link>
      </div>
    </header>
  );
}
