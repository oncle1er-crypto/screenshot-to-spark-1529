import { Pointer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDate, type Invitation } from "@/lib/invitation";
import { useServerFn } from "@tanstack/react-start";
import { listGuestbook, signGuestbook, submitRsvp } from "@/lib/responses.functions";
import { countdown, eventStart, googleCalendarUrl, icsContent, whatsappUrl } from "@/lib/invitation-extras";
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

/** Confirmation de présence, enregistrée et visible par les mariés. */
export function RsvpBlock({ inv }: { inv: Invitation }) {
  const { response, token, name: guestName } = useGuestResponse();
  const send = useServerFn(submitRsvp);
  const [name, setName] = useState(response?.name ?? guestName ?? "");
  const answered = response ? (response as { responded?: boolean }).responded !== false : false;
  const maxGuests = Math.max(0, Math.min(4, (response as { max_guests?: number } | null)?.max_guests ?? 4));
  const [attending, setAttending] = useState<"yes" | "no">(answered && response?.attending === false ? "no" : "yes");
  const [guests, setGuests] = useState(Math.min(response?.guests ?? 0, maxGuests));
  const [note, setNote] = useState(response?.note ?? "");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Indiquez votre nom pour confirmer."); return; }
    if (!inv.id) { setError("Cette invitation n'accepte pas encore les réponses en ligne."); return; }
    setError(""); setState("sending");
    try {
      const r = await send({ data: { id: inv.id, name: name.trim(), attending: attending === "yes", guests, note: note.trim(), ...(response && token ? { token } : {}) } });
      if (!r.ok) throw new Error();
      setState("done");
    } catch {
      setState("idle"); setError("L'envoi a échoué. Vérifiez votre connexion et réessayez.");
    }
  };

  const input = "inv-border w-full rounded-lg border bg-white/60 px-3 py-2.5 text-sm text-black outline-none focus:border-current";

  if (state === "done") {
    return (
      <Section title="Confirmer sa présence">
        <p role="status" className="font-display text-xl italic">
          Merci {name.trim()} ! {attending === "yes" ? "Votre présence est bien notée." : "Votre réponse est bien notée."}
        </p>
      </Section>
    );
  }

  return (
    <Section title="Confirmer sa présence">
      {(response as { welcome?: string } | null)?.welcome && <p className="mx-auto mb-4 max-w-sm break-words font-display text-lg italic">{(response as { welcome?: string }).welcome}</p>}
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
          <input className={input} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="M. et Mme Traoré" required />
        </label>
        <fieldset className="text-sm">
          <legend className="sr-only">Serez-vous présent(e) ?</legend>
          <div className="flex gap-2">
            {([["yes", "Joyeusement présent(e)"], ["no", "À regret, absent(e)"]] as const).map(([v, l]) => (
              <label key={v} className={`inv-border flex-1 cursor-pointer rounded-full border px-3 py-2 text-center text-xs transition ${attending === v ? "inv-accent border-current font-semibold" : "opacity-70"}`}>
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
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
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
  const [name, setName] = useState(gName ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const id = inv.id;

  useEffect(() => {
    if (!id) return;
    list({ data: { id } }).then(setEntries).catch(() => {});
  }, [id, list]);

  if (!id) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) { setError("Indiquez votre nom et un message."); return; }
    setError(""); setSending(true);
    try {
      const r = await sign({ data: { id, name: name.trim(), message: message.trim(), ...(guestToken && asGroup ? { token: guestToken, asGroup: true } : {}) } });
      if (!r.ok) throw new Error();
      setMessage("");
      setEntries(await list({ data: { id } }));
    } catch {
      setError("L'envoi a échoué. Réessayez.");
    } finally { setSending(false); }
  };

  const input = "inv-border w-full rounded-lg border bg-white/60 px-3 py-2.5 text-sm text-black outline-none focus:border-current";
  return (
    <Section title="Livre d'or">
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 text-left">
        <input aria-label="Votre nom" className={input} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="Votre nom" />
        <textarea aria-label="Votre message" rows={3} maxLength={500} className={input} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Un mot doux pour les mariés…" />
        {guestToken && guestGroup && <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={asGroup} onChange={(e) => setAsGroup(e.target.checked)} /> Répondre au nom de mon groupe ({guestGroup})</label>}
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <button type="submit" disabled={sending} className={`${btn} w-full disabled:opacity-50`}>{sending ? "Envoi…" : "Signer le livre d'or"}</button>
      </form>
      {entries.length > 0 && (
        <ul className="mx-auto max-w-sm space-y-3 text-left">
          {entries.slice(0, 20).map((g) => (
            <li key={g.id} className="inv-border rounded-lg border p-3">
              <p className="font-display text-base italic">« {g.message} »</p>
              <p className="mt-1 text-xs opacity-70">— {g.name}</p>
            </li>
          ))}
        </ul>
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
