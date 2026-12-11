import { describe, it, expect } from "vitest";
import { moveWithinSubset } from "./reorder";

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);
const list = (...xs: string[]) => xs.map((id) => ({ id }));

describe("moveWithinSubset", () => {
  it("déplace dans la liste complète quand tout est visible", () => {
    const all = list("a", "b", "c", "d");
    expect(ids(moveWithinSubset(all, ["a", "b", "c", "d"], 0, 2))).toEqual(["b", "c", "a", "d"]);
  });

  it("ne bouge que les éléments visibles, les masqués gardent leur place", () => {
    // b et d sont des brouillons masqués ; on voit [a, c, e] et on monte e en tête
    const all = list("a", "b", "c", "d", "e");
    expect(ids(moveWithinSubset(all, ["a", "c", "e"], 2, 0))).toEqual(["e", "b", "a", "d", "c"]);
  });

  it("reproduit le bug corrigé : l'index filtré n'est pas appliqué à la liste complète", () => {
    const all = list("draft1", "a", "b");
    // on voit [a, b] et on descend a sous b → b, a ; le brouillon reste en tête
    expect(ids(moveWithinSubset(all, ["a", "b"], 0, 1))).toEqual(["draft1", "b", "a"]);
  });

  it("renvoie une copie inchangée si la position ne change pas ou est hors limites", () => {
    const all = list("a", "b");
    expect(ids(moveWithinSubset(all, ["a", "b"], 1, 1))).toEqual(["a", "b"]);
    expect(ids(moveWithinSubset(all, ["a", "b"], 5, 0))).toEqual(["a", "b"]);
  });

  it("ne modifie pas le tableau d'origine", () => {
    const all = list("a", "b", "c");
    moveWithinSubset(all, ["a", "b", "c"], 0, 2);
    expect(ids(all)).toEqual(["a", "b", "c"]);
  });
});
