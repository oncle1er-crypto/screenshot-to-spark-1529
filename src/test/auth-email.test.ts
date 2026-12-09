import { describe, expect, it } from "vitest";
import { needsEmailConfirmation } from "@/lib/auth-email";

describe("needsEmailConfirmation", () => {
  it("detects the Supabase error code", () => {
    expect(needsEmailConfirmation({ code: "email_not_confirmed", message: "x" })).toBe(true);
  });
  it("falls back to the English message when no code is provided", () => {
    expect(needsEmailConfirmation({ message: "Email not confirmed" })).toBe(true);
  });
  it("ignores invalid credentials", () => {
    expect(needsEmailConfirmation({ code: "invalid_credentials", message: "Invalid login credentials" })).toBe(false);
    expect(needsEmailConfirmation(null)).toBe(false);
  });
});
