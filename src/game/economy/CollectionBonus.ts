import type { PropertyEntity } from "@game/entities/PropertyEntity";
import scenarioJson from "@data/scenarios/playa-del-carmen.json";

export interface CollectionProgress {
  coloniaId: string;
  coloniaName: string;
  owned: number;
  total: number;
  complete: boolean;
  bonus: number; // Rental income multiplier (e.g., 1.2 = +20%)
}

/**
 * Calculate collection bonuses for each colonia.
 * Owning all buildable tiles in a colonia grants +20% rental income.
 */
export function getCollectionProgress(
  properties: Record<string, PropertyEntity>,
  playerId: string,
): CollectionProgress[] {
  const scenario = scenarioJson as {
    colonias: Array<{
      id: string;
      name: string;
      colRange?: number[];
      rowRange?: number[];
    }>;
  };

  return scenario.colonias.map((colonia) => {
    const colRange = colonia.colRange ?? [0, 18];
    const rowRange = colonia.rowRange ?? [0, 10];

    // Count buildable tiles in this colonia
    let total = 0;
    let owned = 0;

    for (const prop of Object.values(properties)) {
      const parts = prop.parcelId.split("-");
      const row = parseInt(parts[1] ?? "0", 10);
      const col = parseInt(parts[2] ?? "0", 10);

      if (
        col >= colRange[0]! &&
        col <= colRange[1]! &&
        row >= rowRange[0]! &&
        row <= rowRange[1]!
      ) {
        total++;
        if (prop.ownerId === playerId) owned++;
      }
    }

    const complete = total > 0 && owned >= total;

    return {
      coloniaId: colonia.id,
      coloniaName: colonia.name,
      owned,
      total,
      complete,
      bonus: complete ? 1.2 : 1.0, // +20% when complete
    };
  });
}

/**
 * Get the total rental bonus multiplier for a property based on collection bonuses.
 */
export function getCollectionRentalMultiplier(
  property: PropertyEntity,
  properties: Record<string, PropertyEntity>,
  playerId: string,
): number {
  const progress = getCollectionProgress(properties, playerId);
  const parts = property.parcelId.split("-");
  const row = parseInt(parts[1] ?? "0", 10);
  const col = parseInt(parts[2] ?? "0", 10);

  const scenario = scenarioJson as {
    colonias: Array<{
      id: string;
      colRange?: number[];
      rowRange?: number[];
    }>;
  };

  for (let i = 0; i < scenario.colonias.length; i++) {
    const colonia = scenario.colonias[i]!;
    const colRange = colonia.colRange ?? [0, 18];
    const rowRange = colonia.rowRange ?? [0, 10];

    if (
      col >= colRange[0]! &&
      col <= colRange[1]! &&
      row >= rowRange[0]! &&
      row <= rowRange[1]!
    ) {
      return progress[i]?.bonus ?? 1.0;
    }
  }

  return 1.0;
}
