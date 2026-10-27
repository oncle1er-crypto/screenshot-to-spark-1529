import type { Invitation } from "./invitation";

export type Countdown = { days: number; hours: number; minutes: number; seconds: number; past: boolean };

/** Offset en minutes du fuseau `tz` à l'instant `ref` (via la base IANA du navigateur). */
export function tzOffsetMinutes(tz: string, ref: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(ref);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
  return (asUtc - ref.getTime()) / 60000;
}

export function eventStart(inv: Pick<Invitation, "date" | "time" | "tz">): Date | null {
  if (!inv.date) return null;
  const local = new Date(`${inv.date}T${inv.time || "00:00"}:00`);
  if (isNaN(local.getTime())) return null;
  if (!inv.tz) return local;
  try {
    const [y = 0, m = 1, d = 1] = inv.date.split("-").map(Number);
    const [hh = 0, mm = 0] = (inv.time || "00:00").split(":").map(Number);
    const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
    return new Date(guess.getTime() - tzOffsetMinutes(inv.tz, guess) * 60000);
  } catch {
    return local;
  }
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

/** Extrait l'identifiant vidéo d'un lien YouTube (watch, youtu.be, shorts, embed, live). */
export function parseYouTubeId(url: string): string | null {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0] ?? "";
      return /^[\w-]{6,}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") {
        const v = u.searchParams.get("v");
        return v && /^[\w-]{6,}$/.test(v) ? v : null;
      }
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([\w-]{6,})/);
      if (m) return m[2] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}
