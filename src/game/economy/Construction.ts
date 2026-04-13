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

// --- Upgrade System ---

export interface UpgradeOption {
  id: string;
  label: string;
  description: string;
  cost: number;
  turnsToComplete: number;
  effect: {
    floorsAdded?: number;
    unitsAdded?: number;
    occupancyBoost?: number;
    rentalYieldBoost?: number;
  };
}

export const UPGRADE_OPTIONS: UpgradeOption[] = [
  {
    id: "add_floor",
    label: "Agregar Piso",
    description: "+1 piso, +2 unidades",
    cost: 200_000,
    turnsToComplete: 3,
    effect: { floorsAdded: 1, unitsAdded: 2 },
  },
  {
    id: "renovate",
    label: "Renovar",
    description: "+15% ocupacion",
    cost: 100_000,
    turnsToComplete: 2,
    effect: { occupancyBoost: 0.15 },
  },
  {
    id: "amenities",
    label: "Amenidades",
    description: "Alberca/rooftop: +20% renta",
    cost: 150_000,
    turnsToComplete: 2,
    effect: { rentalYieldBoost: 0.2 },
  },
  {
    id: "premium_finish",
    label: "Acabados Premium",
    description: "+10% valor mercado, +10% renta",
    cost: 250_000,
    turnsToComplete: 3,
    effect: { rentalYieldBoost: 0.1, occupancyBoost: 0.05 },
  },
];

/**
 * Apply an upgrade to a completed property.
 * Returns the property in "under_construction" state for the upgrade duration.
 */
export function applyUpgrade(
  property: PropertyEntity,
  upgrade: UpgradeOption,
): PropertyEntity {
  return {
    ...property,
    status: "under_construction",
    constructionProgress: 0,
    constructionTimeRemaining: upgrade.turnsToComplete,
    constructionCost: property.constructionCost + upgrade.cost,
    floors: property.floors + (upgrade.effect.floorsAdded ?? 0),
    units: property.units + (upgrade.effect.unitsAdded ?? 0),
    occupancyRate: Math.min(1, property.occupancyRate + (upgrade.effect.occupancyBoost ?? 0)),
    monthlyRentalIncome: Math.round(
      property.monthlyRentalIncome * (1 + (upgrade.effect.rentalYieldBoost ?? 0)),
    ),
  };
}
