import { describe, it, expect } from "vitest";
import { canAttachInvitation } from "@/lib/account-ownership";
describe("private account invitations", () => {
  it("allows recovering a legacy draft only with its owner key", () => {
    expect(canAttachInvitation(null, "user-a", "correct", "wrong")).toBe(false);
    expect(canAttachInvitation(null, "user-a", "correct", "correct")).toBe(true);
  });
  it("never lets another account claim an attached invitation", () => {
    expect(canAttachInvitation("user-a", "user-b", "correct", "correct")).toBe(false);
    expect(canAttachInvitation("user-a", "user-a", "correct", "correct")).toBe(true);
  });
});