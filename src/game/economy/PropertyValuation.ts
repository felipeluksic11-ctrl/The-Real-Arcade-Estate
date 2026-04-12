import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { MarketState } from "@game/state/GameStore";
import { clamp } from "@utils/math";

export interface ValuationConfig {
  /** How strongly the market multiplier affects values */
  marketWeight: number;
  /** How strongly zone demand affects values */
  zoneDemandWeight: number;
  /** Beach proximity bonus per cuadra closer than 10 */
  beachProximityBonus: number;
  /** Value bump for completed constructions */
  constructionCompletionBonus: number;
  /** Rental yield as fraction of market value */
  baseRentalYield: Record<string, number>;
}

export const DEFAULT_VALUATION_CONFIG: ValuationConfig = {
  marketWeight: 0.6,
  zoneDemandWeight: 0.3,
  beachProximityBonus: 0.05,
  constructionCompletionBonus: 0.4,
  baseRentalYield: {
    land: 0,
    residential: 0.006,
    commercial: 0.008,
    hotel: 0.012,
    mixed: 0.007,
  },
};

const ZONE_DEMAND_BY_CYCLE: Record<string, Record<string, number>> = {
  boom: { tourist: 1.3, hotel: 1.4, commercial: 1.2, residential: 1.1, mixed: 1.2 },
  peak: { tourist: 1.1, hotel: 1.2, commercial: 1.1, residential: 1.0, mixed: 1.1 },
  bust: { tourist: 0.7, hotel: 0.6, commercial: 0.8, residential: 0.9, mixed: 0.8 },
  recovery: { tourist: 1.0, hotel: 0.9, commercial: 1.0, residential: 1.05, mixed: 1.0 },
};

/**
 * Recalculate a property's market value for the current turn.
 * Pure function — returns updated property, does not mutate.
 */
export function revalueProperty(
  property: PropertyEntity,
  market: MarketState,
  turn: number,
  rand: number,
  config: ValuationConfig = DEFAULT_VALUATION_CONFIG,
): PropertyEntity {
  const baseCost = property.landCost + property.constructionCost;

  // Market cycle effect
  const marketFactor = 1 + (market.cycleMultiplier - 1) * config.marketWeight;

  // Zone demand effect
  const zoneDemand =
    ZONE_DEMAND_BY_CYCLE[market.cyclePhase]?.[property.zone] ?? 1.0;
  const zoneFactor = 1 + (zoneDemand - 1) * config.zoneDemandWeight;

  // Beach proximity bonus
  const beachBonus =
    property.beachDistance < 10
      ? 1 + (10 - property.beachDistance) * config.beachProximityBonus
      : 1.0;

  // Construction completion bonus
  const completionBonus =
    property.status === "completed" || property.status === "rented"
      ? 1 + config.constructionCompletionBonus
      : property.status === "under_construction"
        ? 1 + config.constructionCompletionBonus * (property.constructionProgress / 100)
        : 1.0;

  // Small random noise (-2% to +2%)
  const noise = 1 + (rand - 0.5) * 0.04;

  const newValue = Math.round(
    baseCost * marketFactor * zoneFactor * beachBonus * completionBonus * noise,
  );

  // Rental income
  const yieldRate = config.baseRentalYield[property.type] ?? 0;
  const occupancy = property.occupancyRate;
  const monthlyRental = Math.round(newValue * yieldRate * occupancy);

  return {
    ...property,
    currentMarketValue: clamp(newValue, Math.round(baseCost * 0.3), Math.round(baseCost * 5)),
    monthlyRentalIncome: monthlyRental,
    valueHistory: [
      ...property.valueHistory,
      { turn, value: newValue },
    ],
  };
}

/**
 * Revalue all properties in the map for the current turn.
 */
export function revalueAllProperties(
  properties: Record<string, PropertyEntity>,
  market: MarketState,
  turn: number,
  randFn: () => number,
): Record<string, PropertyEntity> {
  const updated: Record<string, PropertyEntity> = {};
  for (const [id, prop] of Object.entries(properties)) {
    updated[id] = revalueProperty(prop, market, turn, randFn());
  }
  return updated;
}
