import { describe, expect, it } from "vitest";
import { guestStatus, whatsappDigits, whatsappInviteUrl } from "./guest-planning";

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
});
