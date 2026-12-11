/**
 * Déplace un élément à l'intérieur d'un sous-ensemble visible d'une liste ordonnée.
 *
 * La liste admin des projets peut être filtrée (publiés, brouillons, mis en avant) :
 * les index du glisser-déposer se rapportent alors à la liste filtrée. On réordonne
 * le sous-ensemble visible, puis on le replace dans les emplacements qu'il occupait
 * dans la liste complète ; les éléments masqués ne bougent pas.
 */
export function moveWithinSubset<T extends { id: string }>(
  all: T[],
  visibleIds: string[],
  from: number,
  to: number,
): T[] {
  const result = [...all];
  if (from === to || from < 0 || to < 0 || from >= visibleIds.length || to >= visibleIds.length) {
    return result;
  }

  const visible = new Set(visibleIds);
  const slots: number[] = [];
  const subset: T[] = [];
  all.forEach((item, index) => {
    if (visible.has(item.id)) {
      slots.push(index);
      subset.push(item);
    }
  });

  const [moved] = subset.splice(from, 1);
  subset.splice(to, 0, moved);
  slots.forEach((slot, i) => {
    result[slot] = subset[i];
  });
  return result;
}
