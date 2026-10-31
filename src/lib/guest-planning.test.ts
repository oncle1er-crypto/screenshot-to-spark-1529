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
