import type { Invitation } from "./invitation";

export type Countdown = { days: number; hours: number; minutes: number; seconds: number; past: boolean };

export function eventStart(inv: Pick<Invitation, "date" | "time">): Date | null {
  if (!inv.date) return null;
  const d = new Date(`${inv.date}T${inv.time || "00:00"}:00`);
  return isNaN(d.getTime()) ? null : d;
}

export function countdown(target: Date, now: Date): Countdown {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
  const s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    past: false,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

export function googleCalendarUrl(inv: Invitation): string | null {
  const start = eventStart(inv);
  if (!start) return null;
  const end = new Date(start.getTime() + 4 * 3600 * 1000);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${inv.type} — ${inv.title}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: inv.message,
    location: `${inv.place}, ${inv.address}`,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function icsContent(inv: Invitation): string | null {
  const start = eventStart(inv);
  if (!start) return null;
  const end = new Date(start.getTime() + 4 * 3600 * 1000);
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ECF Invitations//FR", "BEGIN:VEVENT",
    `UID:${stamp(start)}-${encodeURIComponent(inv.title)}@ecf`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`${inv.type} — ${inv.title}`)}`,
    `LOCATION:${esc(`${inv.place}, ${inv.address}`)}`,
    `DESCRIPTION:${esc(inv.message)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function whatsappUrl(inv: Invitation, link: string): string {
  const text = `✦ Vous êtes invité(e) ✦\n${inv.type} — ${inv.title}\nOuvrez votre invitation : ${link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
