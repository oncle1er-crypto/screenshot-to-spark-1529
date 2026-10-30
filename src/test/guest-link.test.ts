import { expect, it } from "vitest";
import { guestEmailDraft, guestLinkValid } from "@/lib/guest-link";
it("expires personal response links after 30 days", () => {
  const start = Date.UTC(2026, 9, 30);
  const expiry = new Date(start + 30 * 86400000).toISOString();
  expect(guestLinkValid(expiry, start + 29 * 86400000)).toBe(true);
  expect(guestLinkValid(expiry, start + 30 * 86400000)).toBe(false);
});
it("includes the guest name and only their private link in the email draft", () => {
  const draft = decodeURIComponent(guestEmailDraft("aya@example.com", "Aya", "Notre mariage", "https://example.com/i/abcd?g=private"));
  expect(draft).toContain("Bonjour Aya");
  expect(draft).toContain("https://example.com/i/abcd?g=private");
});