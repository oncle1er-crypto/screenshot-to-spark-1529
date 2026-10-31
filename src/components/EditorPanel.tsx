import { useState } from "react";

/**
 * Rubrique repliable de l'éditeur, avec interrupteur « Afficher / Masquer » facultatif.
 * Le <h2> reste enfant direct de <section> pour le menu « Modifier… ».
 */
export function EditorPanel({
  icon, title, hint, shown, onShown, className = "space-y-3", children, defaultOpen = true,
}: {
  defaultOpen?: boolean;
  icon: string;
  title: string;
  hint?: string;
  shown?: boolean;
  onShown?: (v: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const visible = shown ?? true;
  return (
    <section className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-2xl border bg-card px-4 py-3 shadow-sm sm:px-5">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? `Replier ${title}` : `Déplier ${title}`}
        className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted">
        <span className={`text-xs transition-transform ${open ? "rotate-0" : "-rotate-90"}`} aria-hidden>▼</span>
      </button>
      <h2 className="flex min-w-0 cursor-pointer items-center gap-2 truncate text-lg" onClick={() => setOpen(!open)}>
        <span aria-hidden className="shrink-0 text-base">{icon}</span>
        <span className="truncate">{title}</span>
      </h2>
      {onShown ? (
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          {visible ? "Afficher" : "Masquer"}
          <button type="button" role="switch" aria-checked={visible} aria-label={`Afficher ${title} sur l'invitation`}
            onClick={() => onShown(!visible)}
            className={`relative h-6 w-11 rounded-full border-2 transition ${visible ? "border-primary bg-primary/15" : "border-border bg-muted"}`}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${visible ? "left-[1.35rem] bg-primary" : "left-0.5 bg-muted-foreground/60"}`} />
          </button>
        </label>
      ) : <span />}
      {open && (
        <div className="col-span-3 pb-2 pt-3">
          {!visible ? (
            <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              Rubrique masquée : vos invités ne la verront pas. Activez « Afficher » pour la remettre.
            </p>
          ) : (
            <div className={className}>
              {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
              {children}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
