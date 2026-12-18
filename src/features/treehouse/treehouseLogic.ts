import { getAllFurniture, getAllPets } from '../../curriculum/curriculumRepository';
import type { ProgressState, TreehousePlacement } from '../../core/storage/progressStore';
import type { FurnitureDefinition } from '../../curriculum/types';

/** Computes a spoken spatial English sentence for a pet relative to nearby furniture. */
export function computeSpatialSentence(
  petLabel: string,
  petPos: { x: number; y: number },
  layout: TreehousePlacement[],
  furnitureDefs: FurnitureDefinition[]
): string {
  for (const item of layout) {
    if (item.kind !== 'furniture') continue;
    const dx = Math.abs(petPos.x - item.x);
    const dy = petPos.y - item.y;
    if (dx < 0.16 && Math.abs(dy) < 0.24) {
      const def = furnitureDefs.find((f) => f.id === item.itemId);
      if (!def) continue;
      const prep = dy <= 0 ? 'on' : 'under';
      return `${petLabel} is ${prep} the ${def.name.toLowerCase()}!`;
    }
  }
  return `${petLabel} is in the treehouse!`;
}

/** Returns the next locked furniture or pet gift in star-milestone order. */
export function getNextUnlockableGift(
  state: ProgressState
): { kind: 'pet' | 'furniture'; id: string; name: string; starCost: number } | null {
  for (const furn of getAllFurniture()) {
    if (!state.unlockedFurniture.includes(furn.id)) {
      return { kind: 'furniture', id: furn.id, name: furn.name, starCost: furn.starCost };
    }
  }
  for (const pet of getAllPets()) {
    if (!state.unlockedPets.includes(pet.id)) {
      return { kind: 'pet', id: pet.id, name: pet.name, starCost: pet.starCost };
    }
  }
  return null;
}
