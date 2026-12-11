import { describe, it, expect } from "vitest";
import { postSchema, postUpdateSchema } from "./validations";

describe("postSchema structure/role", () => {
  it("accepte structure et rôle", () => {
    const r = postSchema.parse({ structure: "Fondation Octopus", role: "Prototypage" });
    expect(r.structure).toBe("Fondation Octopus");
    expect(r.role).toBe("Prototypage");
  });
  it("convertit la chaîne vide en null", () => {
    const r = postSchema.parse({ structure: "", role: "" });
    expect(r.structure).toBeNull();
    expect(r.role).toBeNull();
  });
  it("refuse plus de 200 caractères", () => {
    expect(() => postSchema.parse({ structure: "x".repeat(201) })).toThrow();
  });
});

describe("postUpdateSchema (mise à jour partielle)", () => {
  it("ne force pas draft quand on ne change que featured", () => {
    const r = postUpdateSchema.parse({ featured: true });
    expect(r.featured).toBe(true);
    expect(r.draft).toBeUndefined();
  });
  it("ne force pas featured quand on ne change que draft", () => {
    const r = postUpdateSchema.parse({ draft: false });
    expect(r.draft).toBe(false);
    expect(r.featured).toBeUndefined();
  });
});
