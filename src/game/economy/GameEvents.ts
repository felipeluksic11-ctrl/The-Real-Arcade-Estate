import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { MarketState } from "@game/state/GameStore";
import type { ScenarioEventEffect, ScenarioData } from "@data/ScenarioTypes";
import scenarioJson from "@data/scenarios/playa-del-carmen.json";

const scenarioData = scenarioJson as unknown as ScenarioData;
const scenarioEvents = scenarioData.events;

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  effect: ScenarioEventEffect;
}

/**
 * Roll for a random event this turn using scenario-defined events and probabilities.
 * Each event has its own probability. We iterate and check each one.
 * At most one event fires per turn.
 */
export function rollEvent(turn: number, rand: number): GameEvent | null {
  // Use rand to pick a "slot" — distribute across events by their probability
  let cumulative = 0;
  for (const evt of scenarioEvents) {
    cumulative += evt.probability;
    if (rand < cumulative) {
      return {
        id: `${evt.id}-${turn}`,
        title: evt.title,
        description: evt.description,
        effect: evt.effect,
      };
    }
  }

  // No event this turn (rand exceeded total probability)
  return null;
}

/**
 * Apply an event's effect to properties and/or market.
 * Pure function — returns new state.
 */
export function applyEventEffect(
  event: GameEvent,
  properties: Record<string, PropertyEntity>,
  market: MarketState,
): {
  properties: Record<string, PropertyEntity>;
  marketDelta: Partial<MarketState> | null;
} {
  const { effect } = event;

  switch (effect.type) {
    case "market_multiplier_bump": {
      const newMult = parseFloat(
        Math.max(0.5, Math.min(1.6, market.cycleMultiplier + effect.delta)).toFixed(3),
      );
      return {
        properties,
        marketDelta: { cycleMultiplier: newMult },
      };
    }

    case "zone_value_change": {
      const updated: Record<string, PropertyEntity> = {};
      for (const [id, prop] of Object.entries(properties)) {
        // Match by zone type or by parcelId containing zone info
        const parcelZoneId = getPropertyZoneId(prop);
        if (effect.zones.includes(parcelZoneId)) {
          updated[id] = {
            ...prop,
            currentMarketValue: Math.round(prop.currentMarketValue * effect.multiplier),
          };
        } else {
          updated[id] = prop;
        }
      }
      return { properties: updated, marketDelta: null };
    }

    case "sector_value_change": {
      const updated: Record<string, PropertyEntity> = {};
      for (const [id, prop] of Object.entries(properties)) {
        const sectorId = getPropertySectorId(prop);
        if (effect.sectors.includes(sectorId)) {
          updated[id] = {
            ...prop,
            currentMarketValue: Math.round(prop.currentMarketValue * effect.multiplier),
          };
        } else {
          updated[id] = prop;
        }
      }
      return { properties: updated, marketDelta: null };
    }

    case "construction_cost_change": {
      // This affects properties under construction
      const updated: Record<string, PropertyEntity> = {};
      for (const [id, prop] of Object.entries(properties)) {
        if (prop.status === "under_construction") {
          updated[id] = {
            ...prop,
            constructionCost: Math.round(prop.constructionCost * effect.multiplier),
          };
        } else {
          updated[id] = prop;
        }
      }
      return { properties: updated, marketDelta: null };
    }
  }
}

/**
 * Derive the zone ID from a property's parcel coordinates.
 */
function getPropertyZoneId(prop: PropertyEntity): string {
  const parts = prop.parcelId.split("-");
  const col = parseInt(parts[2] ?? "0", 10);

  // Match column to zone
  for (const zone of scenarioData.zones) {
    const [min, max] = zone.colRange;
    if (col >= min && col <= max) return zone.id;
  }
  return "unknown";
}

/**
 * Derive the sector ID from a property's parcel coordinates.
 */
function getPropertySectorId(prop: PropertyEntity): string {
  const parts = prop.parcelId.split("-");
  const row = parseInt(parts[1] ?? "0", 10);

  for (const sector of scenarioData.sectors) {
    const [min, max] = sector.rowRange;
    if (row >= min && row <= max) return sector.id;
  }
  return "unknown";
}
