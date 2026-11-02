import { describe, expect, it } from "vitest";
import { groupSummaries, guestStatus, personalInviteText, whatsappDigits, whatsappInviteUrl } from "./guest-planning";

describe("carnet d'invités", () => {
  it("un invité ajouté avant envoi est en attente", () => {
    expect(guestStatus({ responded: false, attending: false })).toBe("pending");
    expect(guestStatus({ responded: true, attending: true })).toBe("yes");
  });
  it("nettoie le numéro WhatsApp", () => {
    expect(whatsappDigits("+225 07 01 02 03 04")).toBe("2250701020304");
    expect(whatsappDigits("00225 0701")).toBe("2250701");
  });
  it("le lien WhatsApp contient le lien personnel", () => {
    expect(whatsappInviteUrl("+225 07", "Awa", "Mariage", "https://x/i/ab?g=1")).toContain(encodeURIComponent("https://x/i/ab?g=1"));
  });
  it("le message personnel utilise l'accueil personnalisé", () => {
    const t = personalInviteText("Awa", "Mariage", "https://x", "Chère tante Awa, ta présence compte !");
    expect(t.startsWith("Chère tante Awa")).toBe(true);
    expect(t).toContain("https://x");
  });
  it("statut global du groupe", () => {
    const s = groupSummaries([
      { group_name: "Famille", responded: true, attending: true, guests: 2 },
      { group_name: "Famille", responded: false, attending: false, guests: 0 },
      { group_name: "Amis", responded: true, attending: false, guests: 0 },
    ]);
    const fam = s.find((g) => g.group === "Famille")!;
    expect(fam.status).toBe("partial");
    expect(fam.people).toBe(3);
    expect(s.find((g) => g.group === "Amis")!.status).toBe("complete");
  });
});

import { newGuestActivity, whatsappStage } from "./guest-planning";
const ev = (kind: string, created_at = "2026-10-31T10:00:00Z") => ({ id: kind + created_at, rsvp_id: "r", kind, detail: "", created_at });
describe("statuts WhatsApp et notifications", () => {
  it("non envoyé tant qu'aucun envoi n'est noté", () => expect(whatsappStage([])).toBe("not_sent"));
  it("l'étape la plus avancée l'emporte", () => {
    expect(whatsappStage([ev("sent")])).toBe("sent");
    expect(whatsappStage([ev("sent"), ev("opened")])).toBe("opened");
    expect(whatsappStage([ev("opened")], true)).toBe("responded");
  });
  it("ne notifie que l'activité des invités après la dernière visite", () => {
    const list = [ev("sent", "2026-10-31T12:00:00Z"), ev("opened", "2026-10-31T12:00:00Z"), ev("responded", "2026-10-31T08:00:00Z")];
    expect(newGuestActivity(list, "2026-10-31T09:00:00Z").map((e) => e.kind)).toEqual(["opened"]);
  });
});

import { emailInviteUrl } from "./guest-planning";
describe("emailInviteUrl", () => {
  it("contient le destinataire et le lien personnel", () => {
    const u = emailInviteUrl("awa@x.ci", "Awa", "Mariage", "https://x/i/ab?g=1", "Chère Awa");
    expect(u.startsWith("mailto:awa%40x.ci?subject=")).toBe(true);
    expect(u).toContain(encodeURIComponent("https://x/i/ab?g=1"));
    expect(u).toContain(encodeURIComponent("Chère Awa"));
  });
});
