import { describe, it, expect } from "vitest";
import { formatProjectMeta, selectFeatured } from "./projectMeta";

describe("formatProjectMeta", () => {
  it("joint structure · année · rôle", () => {
    expect(formatProjectMeta({ structure: "Fondation Octopus", role: "Conception et fabrication", date: new Date("2024-05-01") }))
      .toBe("Fondation Octopus · 2024 · Conception et fabrication");
  });
  it("ignore les champs vides sans séparateur orphelin", () => {
    expect(formatProjectMeta({ structure: "  ", role: null, date: "2026-01-10" })).toBe("2026");
    expect(formatProjectMeta({ structure: "IDLV", role: "", date: null })).toBe("IDLV");
  });
  it("renvoie null quand rien n'est renseigné", () => {
    expect(formatProjectMeta({})).toBeNull();
  });
  it("lit l'année en UTC (pas de décalage selon le fuseau)", () => {
    expect(formatProjectMeta({ date: "2026-01-01T00:00:00.000Z" })).toBe("2026");
    expect(formatProjectMeta({ date: "2025-12-31T23:30:00.000Z" })).toBe("2025");
  });
  it("ignore une date invalide", () => {
    expect(formatProjectMeta({ structure: "X", date: "pas une date" })).toBe("X");
  });
});

describe("selectFeatured", () => {
  const p = (id: number, featured: boolean) => ({ id, featured });
  it("garde les mis en avant dans l'ordre, au plus max", () => {
    expect(selectFeatured([p(1,false),p(2,true),p(3,true),p(4,true),p(5,true),p(6,true)]).map(x=>x.id)).toEqual([2,3,4,5]);
  });
  it("retombe sur les premiers projets si aucun n'est mis en avant", () => {
    expect(selectFeatured([p(1,false),p(2,false),p(3,false),p(4,false),p(5,false)]).map(x=>x.id)).toEqual([1,2,3,4]);
  });
  it("gère une liste vide", () => {
    expect(selectFeatured([])).toEqual([]);
  });
});
