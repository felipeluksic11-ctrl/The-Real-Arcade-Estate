export interface ScenarioData {
  scenario: ScenarioMeta;
  zones: ZoneConfig[];
  sectors: SectorConfig[];
  colonias: ColoniaConfig[];
  events: ScenarioEvent[];
}

export interface ScenarioMeta {
  id: string;
  name: string;
  description: string;
  currency: string;
  mapCols: number;
  mapRows: number;
}

export interface ZoneConfig {
  id: string;
  name: string;
  type: "residential" | "commercial" | "mixed" | "hotel" | "road" | "road_special" | "beach" | "water" | "infrastructure";
  colRange: [number, number];
  color: string;
  buildable?: boolean;
  developedPct?: number;
  priceRange?: Record<string, number>;
  rentalYield?: { longTerm: number; shortTerm: number };
  buildOptions?: string[];
}

export interface SectorConfig {
  id: string;
  name: string;
  rowRange: [number, number];
  type?: "road";
  multiplier?: number;
  character?: string;
  developedPctOverride?: Record<string, number>;
  priceOverride?: Record<string, number>;
  restrictions?: {
    shortTermRentalAllowed?: boolean;
    hoaFeePerTurn?: number;
    maxFloors?: number;
  };
  specialTiles?: SpecialTileConfig[];
  zoneOverride?: {
    colRange: [number, number];
    replacementZone: ZoneConfig;
  };
}

export interface SpecialTileConfig {
  id: string;
  name: string;
  colRange: [number, number];
  rowRange: [number, number];
  type: "infrastructure";
  buildable: boolean;
  demandBonus: number;
  bonusRadius: number;
}

export interface ColoniaConfig {
  id: string;
  name: string;
  sectors: string[];
  colRange: [number, number];
  rowRange?: [number, number];
  character: string;
}

export interface ScenarioEvent {
  id: string;
  title: string;
  description: string;
  probability: number;
  effect: ScenarioEventEffect;
}

export type ScenarioEventEffect =
  | { type: "zone_value_change"; zones: string[]; multiplier: number }
  | { type: "sector_value_change"; sectors: string[]; multiplier: number }
  | { type: "market_multiplier_bump"; delta: number }
  | { type: "construction_cost_change"; multiplier: number };
