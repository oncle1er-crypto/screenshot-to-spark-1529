import { useEffect, useState } from "react";
import type { Invitation } from "@/lib/invitation";
import { countdown, eventStart, googleCalendarUrl, icsContent, whatsappUrl } from "@/lib/invitation-extras";

const btn = "inv-border inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm transition hover:opacity-80";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="inv-border space-y-4 border-t pt-8">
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
