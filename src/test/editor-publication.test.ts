import { describe, expect, it } from "vitest";
import { DEMO } from "@/lib/invitation";
import { publishInvitationLink, selectInvitationModel } from "@/lib/editor-publication";

describe("exclusive invitation model selection", () => {
  it("replaces Elite when a gallery model is chosen", () => {
    expect(selectInvitationModel({ ...DEMO, elite: "dentelle" }, { tpl: "floral", theme: "romantique" }).elite).toBeUndefined();
  });
  it("removes gallery decoration when Elite is chosen", () => {
    expect(selectInvitationModel({ ...DEMO, tpl: "floral" }, { elite: "domaine" }).tpl).toBeUndefined();
  });
  it("preserves personal information when changing model", () => {
    expect(selectInvitationModel({ ...DEMO, title: "Fête de Léa", photos: ["/test-photo.jpg"] }, { elite: "lustres" })).toMatchObject({ title: "Fête de Léa", photos: ["/test-photo.jpg"] });
  });
});

describe("publication", () => {
  it("does not generate a shared link on failed save", async () => {
    expect(await publishInvitationLink(async () => false, "https://ecf.example", "abcd", "Léa")).toBeNull();
  });
  it("waits for a successful save and retains the unique invitation id", async () => {
    expect(await publishInvitationLink(async () => true, "https://ecf.example", "abcd", " Léa ")).toBe("https://ecf.example/i/abcd?n=L%C3%A9a");
  });
});