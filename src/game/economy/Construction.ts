import type { PropertyEntity, PropertyStatus } from "@game/entities/PropertyEntity";

export interface BuildOption {
  type: PropertyEntity["type"];
  label: string;
  floors: number;
  units: number;
  costPerUnit: number;
  turnsToComplete: number;
  occupancyOnComplete: number;
}

export const BUILD_OPTIONS: BuildOption[] = [
  {
    type: "residential",
    label: "Departamentos",
    floors: 4,
    units: 8,
    costPerUnit: 120_000,
    turnsToComplete: 6,
    occupancyOnComplete: 0.7,
  },
  {
    type: "commercial",
    label: "Local Comercial",
    floors: 2,
    units: 4,
    costPerUnit: 200_000,
    turnsToComplete: 4,
    occupancyOnComplete: 0.5,
  },
  {
    type: "hotel",
    label: "Boutique Hotel",
    floors: 5,
    units: 20,
    costPerUnit: 80_000,
    turnsToComplete: 8,
    occupancyOnComplete: 0.6,
  },
  {
    type: "mixed",
    label: "Uso Mixto",
    floors: 6,
    units: 12,
    costPerUnit: 150_000,
    turnsToComplete: 7,
    occupancyOnComplete: 0.6,
  },
];

/**
 * Start construction on a vacant property. Returns the updated property and the total cost.
 */
export function startConstruction(
  property: PropertyEntity,
  option: BuildOption,
): { property: PropertyEntity; totalCost: number } {
  const totalCost = option.costPerUnit * option.units;

  return {
    totalCost,
    property: {
      ...property,
      type: option.type,
      status: "under_construction" as PropertyStatus,
      floors: option.floors,
      units: option.units,
      constructionCost: totalCost,
      constructionProgress: 0,
      constructionTimeRemaining: option.turnsToComplete,
      occupancyRate: 0,
    },
  };
}

/**
 * Advance construction by one turn for all properties owned by the player.
 * Properties that reach 100% become "completed".
 */
export function advanceConstruction(
  properties: Record<string, PropertyEntity>,
  playerId: string,
): Record<string, PropertyEntity> {
  const updated: Record<string, PropertyEntity> = {};

  for (const [id, prop] of Object.entries(properties)) {
    if (
      prop.ownerId === playerId &&
      prop.status === "under_construction" &&
      prop.constructionTimeRemaining > 0
    ) {
      const remaining = prop.constructionTimeRemaining - 1;

      if (remaining <= 0) {
        // Construction complete
        updated[id] = {
          ...prop,
          status: "completed",
          constructionProgress: 100,
          constructionTimeRemaining: 0,
          occupancyRate: getBuildOption(prop.type)?.occupancyOnComplete ?? 0.6,
        };
      } else {
        updated[id] = {
          ...prop,
          constructionProgress: Math.min(
            99,
            prop.constructionProgress +
              Math.round(100 / (remaining + 1)),
          ),
          constructionTimeRemaining: remaining,
        };
      }
    } else {
      updated[id] = prop;
    }
  }

  return updated;
}

function getBuildOption(type: PropertyEntity["type"]): BuildOption | undefined {
  return BUILD_OPTIONS.find((o) => o.type === type);
}
