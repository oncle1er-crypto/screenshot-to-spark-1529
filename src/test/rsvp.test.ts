import { describe, expect, it } from "vitest";
import { invitationDeadlineFromCode, isRsvpClosed, normalizeGuestName } from "@/lib/rsvp";

const encode = (value: unknown) =>
  btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

describe("isRsvpClosed", () => {
  it("accepte encore les réponses le jour de la date limite", () => {
    expect(isRsvpClosed("2027-02-14", new Date("2027-02-14T23:30:00Z"))).toBe(false);
  });
  it("ferme les réponses dès le lendemain", () => {
    expect(isRsvpClosed("2027-02-14", new Date("2027-02-15T00:00:01Z"))).toBe(true);
  });
  it("reste ouvert sans date limite valide", () => {
    expect(isRsvpClosed(undefined)).toBe(false);
    expect(isRsvpClosed(null)).toBe(false);
    expect(isRsvpClosed("pas une date")).toBe(false);
  });
});

describe("invitationDeadlineFromCode", () => {
  it("extrait la date limite d'une invitation encodée", () => {
    expect(invitationDeadlineFromCode(encode({ rsvpDeadline: "2027-02-14" }))).toBe("2027-02-14");
  });
  it("ignore un code absent, illisible ou mal formé", () => {
    expect(invitationDeadlineFromCode(null)).toBeNull();
    expect(invitationDeadlineFromCode("pas-du-base64-json")).toBeNull();
    expect(invitationDeadlineFromCode(encode({ rsvpDeadline: "14/02/2027" }))).toBeNull();
  });
});

describe("normalizeGuestName", () => {
  it("ignore la casse et les espaces superflus", () => {
    expect(normalizeGuestName("  M.  et Mme   Traoré ")).toBe("m. et mme traoré");
  });
  it("distingue deux noms différents", () => {
    expect(normalizeGuestName("Awa Koné")).not.toBe(normalizeGuestName("Kouadio"));
  });
});
