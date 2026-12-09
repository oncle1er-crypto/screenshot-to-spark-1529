import { describe, expect, it } from "vitest";
import { ELITE, ELITE_BAPTEME_DEFAULT, monogram } from "@/lib/elite";
import { BAPTEME_DEMO, TEMPLATE_BY_ID, demoForTemplate } from "@/lib/templates";

const tpl = (id: string) => TEMPLATE_BY_ID[id]!;

describe("décors de baptême", () => {
  it("propose trois décors animés dédiés au baptême, sans mariage", () => {
    for (const id of ["anges", "aube", "rose"]) {
      const t = tpl(id);
      expect(t, id).toBeTruthy();
      expect(t.cats).toContain("bapteme");
      expect(t.cats).not.toContain("mariage");
      expect(t.motion).toBeTruthy();
      expect(t.art).toBeTruthy();
    }
  });

  it("garde une animation différente par décor", () => {
    const motions = ["anges", "aube", "rose"].map((id) => tpl(id).motion);
    expect(new Set(motions).size).toBe(3);
  });

  it("affiche un prénom d'enfant sur les aperçus de baptême", () => {
    expect(demoForTemplate(tpl("anges"))).toEqual(BAPTEME_DEMO);
    expect(demoForTemplate(tpl("sauge"))).toEqual({});
    expect(demoForTemplate(undefined)).toEqual({});
  });
});

describe("modèle Élite Petit Ange", () => {
  it("ajoute une cinématique de baptême", () => {
    const ange = ELITE.find((m) => m.id === "ange");
    expect(ange?.kind).toBe("bapteme");
    expect(ange?.kicker).toMatch(/baptême/i);
    expect(ELITE_BAPTEME_DEFAULT.b).toBe("");
  });

  it("signe un monogramme à une ou deux lettres", () => {
    expect(monogram({ a: "Grâce", b: "", date: "", place: "" })).toBe("G");
    expect(monogram({ a: "Awa", b: "Kouadio", date: "", place: "" })).toBe("AK");
    expect(monogram({ a: "Grâce Awa", b: "", date: "", place: "" })).toBe("GA");
  });
});
