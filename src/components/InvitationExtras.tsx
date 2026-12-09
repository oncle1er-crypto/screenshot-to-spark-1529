import { Pointer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDate, type Invitation } from "@/lib/invitation";
import { useServerFn } from "@tanstack/react-start";
import { listGuestbook, signGuestbook, submitRsvp } from "@/lib/responses.functions";
import { countdown, eventStart, googleCalendarUrl, icsContent, whatsappUrl } from "@/lib/invitation-extras";
import { DEMO_INVITATION_ID, isRsvpClosed, type RsvpFailure } from "@/lib/rsvp";
import { useGuestResponse } from "@/components/GuestResponseProvider";

const btn = "inv-border inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm transition hover:opacity-80";

function Section({ title, children, bare = false }: { title: string; children: React.ReactNode; bare?: boolean }) {
  return (
    <section className={bare ? "space-y-4" : "inv-border space-y-4 border-t pt-8"}>
      <p className="inv-accent text-[0.65rem] uppercase tracking-[0.35em]">{title}</p>
      {children}
    </section>
  );
}

export function CountdownBlock({ inv }: { inv: Invitation }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const start = eventStart(inv);
  if (!start) return null;
  const c = now ? countdown(start, now) : null;
  const cells: [string, number | undefined][] = [
    ["Jours", c?.days], ["Heures", c?.hours], ["Minutes", c?.minutes], ["Secondes", c?.seconds],
  ];
  return (
    <Section title="Le grand jour approche">
      {c?.past ? (
        <p className="font-display text-2xl italic">C'est le jour J !</p>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {cells.map(([l, v]) => (
            <div key={l} className="inv-border rounded-sm border py-3">
              <p className="font-display text-3xl tabular-nums">{v === undefined ? "–" : String(v).padStart(2, "0")}</p>
              <p className="text-[0.6rem] uppercase tracking-widest opacity-70">{l}</p>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

export function ProgramBlock({ inv }: { inv: Invitation }) {
  const steps = inv.program.filter((s) => s.label);
  if (!steps.length) return null;
  return (
    <Section title="Programme de la journée">
      <ol className="mx-auto max-w-xs space-y-0 text-left">
        {steps.map((s, i) => (
          <li key={i} className="inv-border relative border-l pb-5 pl-6 last:pb-0">
            <span className="inv-accent absolute -left-[0.4rem] top-0 text-sm leading-none">✦</span>
            <p className="inv-accent text-xs tracking-widest">{s.time.replace(":", "H")}</p>
            <p className="font-display text-lg">{s.label}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function GiftBlock({ inv }: { inv: Invitation }) {
  const [copied, setCopied] = useState<number | null>(null);
  const list = inv.payments.filter((p) => p.number);
  if (!list.length) return null;
  const copy = (i: number, v: string) => {
    navigator.clipboard.writeText(v);
    setCopied(i);
    setTimeout(() => setCopied(null), 1800);
  };
  return (
    <Section title="Enveloppe digitale">
      {inv.giftNote && <p className="mx-auto max-w-sm text-sm opacity-85">{inv.giftNote}</p>}
      <div className="space-y-3">
        {list.map((p, i) => (
          <div key={i} className="inv-border flex items-center justify-between gap-3 rounded-sm border p-4 text-left">
            <div className="min-w-0">
              <p className="inv-accent text-xs uppercase tracking-widest">{p.provider}</p>
              <p className="truncate font-semibold tabular-nums">{p.number}</p>
              {p.holder && <p className="text-xs opacity-70">{p.holder}</p>}
            </div>
            <button onClick={() => copy(i, p.number)} className={`${btn} shrink-0 px-4 py-1.5 text-xs`}>
              {copied === i ? "Copié ✓" : "Copier"}
            </button>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** La cérémonie : message des mariés, familles, lieu, date et heure. */
export function CeremonyBlock({ inv, dated = true }: { inv: Invitation; dated?: boolean }) {
  return (
    <Section title="La cérémonie">
      {inv.message && <p className="mx-auto max-w-sm font-display text-xl italic leading-relaxed opacity-90">« {inv.message} »</p>}
      {inv.families && <p className="text-sm opacity-80">{inv.families}</p>}
      <div className="space-y-1 pt-2">
        {dated && <p className="font-display text-lg capitalize">{formatDate(inv.date)}</p>}
        {inv.time && <p className="inv-accent text-xs tracking-widest">{inv.time.replace(":", "H")}</p>}
        <p className="text-sm font-semibold">{inv.place}</p>
        {inv.address && <p className="text-xs opacity-70">{inv.address}</p>}
      </div>
    </Section>
  );
}

/** La réception : lieu, adresse et informations pratiques. Masquée sans contenu. */
export function ReceptionBlock({ inv }: { inv: Invitation }) {
  if (!inv.receptionPlace && !inv.receptionAddress) return null;
  return (
    <Section title="La réception">
      <p className="font-display text-lg">{inv.receptionPlace}</p>
      {inv.receptionAddress && <p className="text-xs opacity-70">{inv.receptionAddress}</p>}
      <a
        className={`${btn} mt-2`}
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${inv.receptionPlace} ${inv.receptionAddress}`)}`}
        target="_blank" rel="noreferrer"
      >
        Itinéraire
      </a>
    </Section>
  );
}

/** Galerie de photographies : navigation tactile + boutons accessibles. Masquée sans photo. */
export function GalleryBlock({ inv }: { inv: Invitation }) {
  const photos = (inv.photos ?? []).filter((p) => p.trim());
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement | null>(null);
  if (!photos.length) return null;
  if (inv.theme === "polaroid") {
    return (
      <Section title="Nos instantanés">
        <div className="grid grid-cols-2 gap-6 px-2 py-4">
          {photos.map((src, i) => (
            <figure key={src + i} className="polaroid-frame" style={{ transform: `rotate(${[-4, 3, -2, 5, -3, 2][i % 6]}deg)` }}>
              <img src={src} alt={`Photographie ${i + 1} sur ${photos.length}`} loading="lazy" className="aspect-square w-full object-cover" />
            </figure>
          ))}
        </div>
      </Section>
    );
  }
  if (inv.theme === "atelier" || inv.theme === "kraft") {
    return (
      <Section title="Nos photographies">
        <div className="grid grid-cols-2 gap-5 px-2 py-3">
          {photos.map((src, i) => (
            <figure key={src + i} className="polaroid" style={{ transform: `rotate(${[-4, 3, -2, 5, -3, 2][i % 6]}deg)` }}>
              <img src={src} alt={`Photographie ${i + 1} sur ${photos.length}`} loading="lazy" className="aspect-square w-full object-cover" />
            </figure>
          ))}
        </div>
      </Section>
    );
  }
  const go = (d: number) => {
    const next = (index + d + photos.length) % photos.length;
    const el = track.current;
    if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  };
  return (
    <Section title="Nos photographies">
      <div className="inv-border relative overflow-hidden rounded-xl border">
        <div
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
            if (i !== index) setIndex(i);
          }}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((src, i) => (
            <img
              key={src + i}
              src={src}
              alt={`Photographie ${i + 1} sur ${photos.length}`}
              loading="lazy"
              className="aspect-[4/3] w-full shrink-0 snap-center object-cover"
            />
          ))}
        </div>
        {photos.length > 1 && (
          <>
            <button aria-label="Photographie précédente" onClick={() => go(-1)}
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white transition hover:bg-black/55">‹</button>
            <button aria-label="Photographie suivante" onClick={() => go(1)}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white transition hover:bg-black/55">›</button>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="flex justify-center gap-1.5" aria-hidden>
          {photos.map((_, i) => (
            <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === index ? "inv-accent bg-current" : "bg-current opacity-25"}`} />
          ))}
        </div>
      )}
    </Section>
  );
}

/** Mini-calendrier du mois de l'événement, date mise en évidence. */
export function MonthCalendarBlock({ inv }: { inv: Invitation }) {
  if (!inv.date) return null;
  const [y, m, d] = inv.date.split("-").map(Number);
  if (!y || !m || !d) return null;
  const first = new Date(y, m - 1, 1);
  const daysInMonth = new Date(y, m, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // semaine commençant le lundi
  const monthName = first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  return (
    <div className="mx-auto mt-6 max-w-xs">
      <p className="mb-2 font-display text-lg capitalize">{monthName}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem]">
        {["L", "M", "M", "J", "V", "S", "D"].map((w, i) => (
          <span key={i} className="inv-accent py-1 font-semibold uppercase">{w}</span>
        ))}
        {cells.map((day, i) => (
          <span
            key={i}
            aria-current={day === d ? "date" : undefined}
            className={`flex aspect-square items-center justify-center rounded-full tabular-nums ${
              day === d ? "inv-accent border border-current font-bold" : day ? "opacity-75" : ""
            }`}
          >
            {day ?? ""}
          </span>
        ))}
      </div>
    </div>
  );
}

type SavedReply = { name: string; attending: boolean; guests: number; note: string };

const replyKey = (id: string) => `ecf-rsvp-${id}`;

function readSavedReply(id: string | undefined): SavedReply | null {
  if (!id) return null;
  try {
    const raw = JSON.parse(localStorage.getItem(replyKey(id)) ?? "null") as Partial<SavedReply> | null;
    return raw && typeof raw.name === "string"
      ? { name: raw.name, attending: Boolean(raw.attending), guests: Number(raw.guests) || 0, note: typeof raw.note === "string" ? raw.note : "" }
      : null;
  } catch {
    return null;
  }
}

function saveReply(id: string | undefined, reply: SavedReply) {
  if (!id) return;
  try { localStorage.setItem(replyKey(id), JSON.stringify(reply)); } catch { /* stockage local indisponible */ }
}

function rsvpErrorMessage(reason?: RsvpFailure): string {
  switch (reason) {
    case "closed": return "Les réponses en ligne sont closes.";
    case "expired": return "Ce lien personnel a expiré. Demandez un nouveau lien aux hôtes.";
    case "demo": return "Aperçu de démonstration : rien n'est enregistré.";
    default: return "L'envoi a échoué. Vérifiez votre connexion et réessayez.";
  }
}

/** Confirmation de présence, enregistrée et visible par les mariés. */
export function RsvpBlock({ inv }: { inv: Invitation }) {
  const { response, token, name: guestName } = useGuestResponse();
  const send = useServerFn(submitRsvp);
  const preview = !inv.id || inv.id === DEMO_INVITATION_ID;
  const closed = isRsvpClosed(inv.rsvpDeadline);
  const [saved, setSaved] = useState<SavedReply | null>(() => readSavedReply(inv.id));
  const responded = response ? (response as { responded?: boolean }).responded !== false : false;
  const serverReply: SavedReply | null = response && responded
    ? { name: response.name, attending: response.attending, guests: response.guests, note: response.note }
    : null;
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const known: SavedReply | null = state === "done" && saved ? saved : serverReply ?? saved;
  const maxGuests = Math.max(0, Math.min(4, (response as { max_guests?: number } | null)?.max_guests ?? 4));
  const [name, setName] = useState(known?.name ?? guestName ?? "");
  const [attending, setAttending] = useState<"yes" | "no">(known?.attending === false ? "no" : "yes");
  const [guests, setGuests] = useState(Math.min(known?.guests ?? 0, maxGuests));
  const [note, setNote] = useState(known?.note ?? "");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const welcome = (response as { welcome?: string } | null)?.welcome;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Indiquez votre nom pour confirmer."); return; }
    if (!inv.id) { setError(rsvpErrorMessage("demo")); return; }
    setError(""); setState("sending");
    try {
      const r = await send({ data: { id: inv.id, name: name.trim(), attending: attending === "yes", guests, note: note.trim(), ...(response && token ? { token } : {}) } });
      if (!r.ok) {
        setState("idle");
        setError(rsvpErrorMessage("reason" in r ? r.reason : undefined));
        return;
      }
      const reply: SavedReply = { name: name.trim(), attending: attending === "yes", guests: attending === "yes" ? guests : 0, note: note.trim() };
      saveReply(inv.id, reply);
      setSaved(reply);
      setEditing(false);
      setState("done");
    } catch {
      setState("idle");
      setError(rsvpErrorMessage());
    }
  };

  const input = "inv-border w-full rounded-lg border bg-[color-mix(in_oklab,var(--inv-bg)_88%,white)] px-3 py-2.5 text-sm text-[var(--inv-fg)] placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--inv-accent)]";

  if (preview) {
    return (
      <Section title="Confirmer sa présence">
        <p className="mx-auto max-w-sm text-sm opacity-80">Aperçu de démonstration : les réponses ne sont pas enregistrées.</p>
      </Section>
    );
  }

  if (closed && !known) {
    return (
      <Section title="Confirmer sa présence">
        <p className="mx-auto max-w-sm text-sm opacity-85">
          Les réponses en ligne sont closes{inv.rsvpDeadline ? <> depuis le <b>{formatDate(inv.rsvpDeadline)}</b></> : null}.
          Contactez directement les hôtes pour toute précision.
        </p>
      </Section>
    );
  }

  if (known && !editing) {
    const attendLabel = known.attending ? "Joyeusement présent(e)" : "À regret, absent(e)";
    const guestsLabel = known.attending && known.guests > 0 ? ` · ${known.guests} accompagnant${known.guests > 1 ? "s" : ""}` : "";
    return (
      <Section title="Confirmer sa présence">
        {welcome && <p className="mx-auto max-w-sm break-words font-display text-lg italic">{welcome}</p>}
        <div role="status" className="mx-auto max-w-sm space-y-2">
          <p className="font-display text-xl italic">
            {state === "done" ? `Merci ${known.name} ! Votre réponse est bien notée.` : "Votre réponse est bien enregistrée."}
          </p>
          <p className="text-sm opacity-85">{attendLabel}{guestsLabel}</p>
          {known.note && <p className="text-sm italic opacity-75">« {known.note} »</p>}
        </div>
        {!closed && (
          <button type="button" onClick={() => { setEditing(true); setState("idle"); }} className={btn}>
            Modifier ma réponse
          </button>
        )}
      </Section>
    );
  }

  return (
    <Section title="Confirmer sa présence">
      {welcome && <p className="mx-auto max-w-sm break-words font-display text-lg italic">{welcome}</p>}
      <p className="rsvp-hint flex items-center justify-center gap-2 text-center">
        <span className="rsvp-hand inline-flex" aria-hidden="true">
          <Pointer className="h-5 w-5 rotate-180" strokeWidth={1.8} />
        </span>
        <span className="rsvp-hint-label text-xs font-semibold uppercase tracking-wide">
          Très important&nbsp;: merci de valider votre réponse
        </span>
      </p>
      {inv.rsvpDeadline && (
        <p className="text-xs opacity-75">Merci de répondre avant le <b>{formatDate(inv.rsvpDeadline)}</b>.</p>
      )}
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 text-left">
        <label className="block text-sm">
          Votre nom
          <input className={input} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="M. et Mme Traoré" required
            aria-invalid={Boolean(error && !name.trim()) || undefined} aria-describedby={error ? "rsvp-error" : undefined} />
        </label>
        <fieldset className="text-sm">
          <legend className="sr-only">Serez-vous présent(e) ?</legend>
          <div className="flex gap-2">
            {([["yes", "Joyeusement présent(e)"], ["no", "À regret, absent(e)"]] as const).map(([v, l]) => (
              <label key={v} className={`inv-border flex-1 cursor-pointer rounded-full border px-3 py-2 text-center text-xs transition focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-current ${attending === v ? "inv-accent border-current font-semibold" : "opacity-70"}`}>
                <input type="radio" name="rsvp" value={v} checked={attending === v} onChange={() => setAttending(v)} className="sr-only" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        {inv.allowGuests && attending === "yes" && maxGuests > 0 && (
          <label className="block text-sm">
            Accompagnants{response ? ` (jusqu’à ${maxGuests} pour vous)` : ""}
            <select className={input} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {Array.from({ length: maxGuests + 1 }, (_, g) => g).map((g) => <option key={g} value={g}>{g === 0 ? "Je viens seul(e)" : `+${g} accompagnant${g > 1 ? "s" : ""}`}</option>)}
            </select>
          </label>
        )}
        <label className="block text-sm">
          Un mot pour les mariés (facultatif)
          <textarea rows={2} maxLength={500} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {error && <p id="rsvp-error" role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <button type="submit" disabled={state === "sending"} className={`${btn} w-full disabled:opacity-50`}>
          {state === "sending" ? "Envoi…" : "Envoyer ma réponse"}
        </button>
      </form>
    </Section>
  );
}

type GuestEntry = { id: string; name: string; message: string; created_at: string };

/** Livre d'or : chaque message est enregistré et visible par tous les invités. */
export function GuestbookBlock({ inv }: { inv: Invitation }) {
  const sign = useServerFn(signGuestbook);
  const { response: guestResp, token: guestToken, name: gName } = useGuestResponse();
  const guestGroup = (guestResp as { group_name?: string } | null)?.group_name ?? "";
  const [asGroup, setAsGroup] = useState(false);
  const list = useServerFn(listGuestbook);
  const [entries, setEntries] = useState<GuestEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState(gName ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const id = inv.id;

  useEffect(() => {
    if (!id || id === DEMO_INVITATION_ID) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    list({ data: { id } })
      .then((rows) => { if (!cancelled) setEntries(rows); })
      .catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, list]);

  if (!id || id === DEMO_INVITATION_ID) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) { setError("Indiquez votre nom et un message."); return; }
    setError(""); setSending(true); setSent(false);
    try {
      const r = await sign({ data: { id, name: name.trim(), message: message.trim(), ...(guestToken && asGroup ? { token: guestToken, asGroup: true } : {}) } });
      if (!r.ok) throw new Error();
      setMessage("");
      setSent(true);
      setEntries(await list({ data: { id } }));
    } catch {
      setError("L'envoi a échoué. Vérifiez votre connexion et réessayez.");
    } finally { setSending(false); }
  };

  const input = "inv-border w-full rounded-lg border bg-[color-mix(in_oklab,var(--inv-bg)_88%,white)] px-3 py-2.5 text-sm text-[var(--inv-fg)] placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--inv-accent)]";
  const visible = showAll ? entries : entries.slice(0, 20);
  return (
    <Section title="Livre d'or">
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 text-left">
        <input aria-label="Votre nom" className={input} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="Votre nom"
          aria-invalid={Boolean(error && !name.trim()) || undefined} aria-describedby={error ? "guestbook-error" : undefined} />
        <textarea aria-label="Votre message" rows={3} maxLength={500} className={input} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Un mot doux pour les mariés…"
          aria-invalid={Boolean(error && !message.trim()) || undefined} aria-describedby={error ? "guestbook-error" : undefined} />
        {guestToken && guestGroup && <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={asGroup} onChange={(e) => setAsGroup(e.target.checked)} /> Répondre au nom de mon groupe ({guestGroup})</label>}
        {error && <p id="guestbook-error" role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        {sent && <p role="status" className="text-xs font-semibold">Merci, votre message est publié.</p>}
        <button type="submit" disabled={sending} className={`${btn} w-full disabled:opacity-50`}>{sending ? "Envoi…" : "Signer le livre d'or"}</button>
      </form>
      {loading ? (
        <p className="text-xs opacity-75">Chargement des messages…</p>
      ) : loadError ? (
        <p role="status" className="text-xs opacity-75">Impossible de charger les messages pour le moment.</p>
      ) : entries.length === 0 ? (
        <p className="text-xs opacity-75">Soyez les premiers à laisser un mot aux mariés.</p>
      ) : (
        <>
          <ul className="mx-auto max-w-sm space-y-3 text-left">
            {visible.map((g) => (
              <li key={g.id} className="inv-border rounded-lg border p-3">
                <p className="font-display text-base italic">« {g.message} »</p>
                <p className="mt-1 text-xs opacity-70">— {g.name}</p>
              </li>
            ))}
          </ul>
          {!showAll && entries.length > 20 && (
            <button type="button" onClick={() => setShowAll(true)} className={btn}>
              Afficher tous les messages ({entries.length})
            </button>
          )}
        </>
      )}
    </Section>
  );
}

export function ActionsBlock({ inv }: { inv: Invitation }) {
  const [link, setLink] = useState("");
  useEffect(() => setLink(window.location.href), []);
  const gcal = googleCalendarUrl(inv);
  const downloadIcs = () => {
    const ics = icsContent(inv);
    if (!ics) return;
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "invitation.ics";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Section title="Pratique">
      <div className="flex flex-wrap justify-center gap-3">
        <a className={btn} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${inv.place} ${inv.address}`)}`} target="_blank" rel="noreferrer">
          Itinéraire
        </a>
        {gcal && <a className={btn} href={gcal} target="_blank" rel="noreferrer">Google Agenda</a>}
        {gcal && <button className={btn} onClick={downloadIcs}>Apple / Outlook</button>}
        <a className={btn} href={whatsappUrl(inv, link)} target="_blank" rel="noreferrer">Partager sur WhatsApp</a>
      </div>
    </Section>
  );
}
