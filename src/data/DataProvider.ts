import type { PropertyEntity } from "@game/entities/PropertyEntity";
import type { GameMode } from "@game/state/GameStore";
import { createVacantProperty, type ZoneType } from "@game/entities/PropertyEntity";
import type { ScenarioData, ZoneConfig, SectorConfig, ColoniaConfig } from "./ScenarioTypes";
import scenarioJson from "./scenarios/playa-del-carmen.json";
import { seededRandom } from "@utils/math";
import { findPoiAtTile, LANDMARK_POIS } from "./PoiMapper";

// Cast the imported JSON to our typed interface
const scenario = scenarioJson as unknown as ScenarioData;

export interface TileInfo {
  col: number;
  row: number;
  tileType: string;
  zoneId: string;
  zoneName: string;
  sectorId: string;
  sectorName: string;
  coloniaName: string;
  color: string;
  buildable: boolean;
  isSpecialTile: boolean;
  specialTileId: string | null;
  specialTileName: string | null;
  parcelId: string | null;
  isDeveloped: boolean;
}

export interface ScenarioConfig {
  id: string;
  name: string;
  description: string;
  mapCols: number;
  mapRows: number;
}

export interface IDataProvider {
  getScenario(): ScenarioConfig;
  getProperties(): Record<string, PropertyEntity>;
  getTileMap(): TileInfo[][];
  getScenarioData(): ScenarioData;
}

/**
 * Find which zone a column belongs to.
 */
function findZone(col: number, _row: number, sector: SectorConfig | null): ZoneConfig | null {
  // Check if sector has a zone override for this column range
  if (sector?.zoneOverride) {
    const [oMin, oMax] = sector.zoneOverride.colRange;
    if (col >= oMin && col <= oMax) {
      return sector.zoneOverride.replacementZone;
    }
  }

  for (const zone of scenario.zones) {
    const [min, max] = zone.colRange;
    if (col >= min && col <= max) return zone;
  }
  return null;
}

/**
 * Find which sector a row belongs to.
 */
function findSector(row: number): SectorConfig | null {
  for (const sector of scenario.sectors) {
    const [min, max] = sector.rowRange;
    if (row >= min && row <= max) return sector;
  }
  return null;
}

/**
 * Find which colonia a tile belongs to.
 */
function findColonia(col: number, row: number, sector: SectorConfig | null): ColoniaConfig | null {
  if (!sector) return null;

  for (const colonia of scenario.colonias) {
    if (!colonia.sectors.includes(sector.id)) continue;
    const [cMin, cMax] = colonia.colRange;
    if (col < cMin || col > cMax) continue;

    if (colonia.rowRange) {
      const [rMin, rMax] = colonia.rowRange;
      if (row < rMin || row > rMax) continue;
    }

    return colonia;
  }
  return null;
}

/**
 * Check if a tile is a special tile (e.g., ferry terminal).
 */
function findSpecialTile(col: number, row: number): { id: string; name: string } | null {
  for (const sector of scenario.sectors) {
    if (!sector.specialTiles) continue;
    for (const st of sector.specialTiles) {
      const [cMin, cMax] = st.colRange;
      const [rMin, rMax] = st.rowRange;
      if (col >= cMin && col <= cMax && row >= rMin && row <= rMax) {
        return { id: st.id, name: st.name };
      }
    }
  }
  return null;
}

/**
 * Get the effective developed percentage for a zone in a sector.
 */
function getDevelopedPct(zone: ZoneConfig, sector: SectorConfig | null): number {
  if (sector?.developedPctOverride?.[zone.id] !== undefined) {
    return sector.developedPctOverride[zone.id]!;
  }
  return zone.developedPct ?? 0;
}

/**
 * Get effective land price considering sector multiplier and overrides.
 */
function getLandPrice(zone: ZoneConfig, sector: SectorConfig | null): number {
  const basePrice = sector?.priceOverride?.["land"] ?? zone.priceRange?.["land"] ?? 0;
  const multiplier = sector?.multiplier ?? 1.0;
  return Math.round(basePrice * multiplier);
}

/**
 * Map zone type to a ZoneType for PropertyEntity.
 */
function zoneTypeToPropertyZone(zoneType: string): ZoneType {
  const mapping: Record<string, ZoneType> = {
    residential: "residential",
    commercial: "commercial",
    hotel: "hotel",
    mixed: "mixed",
  };
  return mapping[zoneType] ?? "residential";
}

/**
 * Street names for flavor — placed on road rows.
 */
const STREET_NAMES: Record<number, string> = {
  0: "Calle 12",
  5: "Av. Constituyentes",
  10: "Calle 4",
};

class ScenarioProvider implements IDataProvider {
  private tileMap: TileInfo[][] | null = null;
  private properties: Record<string, PropertyEntity> | null = null;
  private seed: number;

  constructor(seed: number = 42) {
    this.seed = seed;
  }

  getScenario(): ScenarioConfig {
    const s = scenario.scenario;
    return {
      id: s.id,
      name: s.name,
      description: s.description,
      mapCols: s.mapCols,
      mapRows: s.mapRows,
    };
  }

  getScenarioData(): ScenarioData {
    return scenario;
  }

  getTileMap(): TileInfo[][] {
    if (this.tileMap) return this.tileMap;
    this.buildMap();
    return this.tileMap!;
  }

  getProperties(): Record<string, PropertyEntity> {
    if (this.properties) return this.properties;
    this.buildMap();
    return this.properties!;
  }

  private buildMap(): void {
    const { mapCols, mapRows } = scenario.scenario;
    const rand = seededRandom(this.seed);
    const tiles: TileInfo[][] = [];
    const props: Record<string, PropertyEntity> = {};

    for (let row = 0; row < mapRows; row++) {
      tiles[row] = [];
      for (let col = 0; col < mapCols; col++) {
        const sector = findSector(row);
        const zone = findZone(col, row, sector);
        const colonia = findColonia(col, row, sector);
        const specialTile = findSpecialTile(col, row);

        // Determine road direction for rendering
        const sectorIsRoad = sector?.type === "road";
        const zoneIsRoad = zone?.type === "road";
        const zoneIsSpecial = zone?.type === "road_special";
        const isRoad = sectorIsRoad || zoneIsRoad || zoneIsSpecial;

        // Determine if buildable
        const isBuildable =
          !isRoad &&
          zone?.buildable !== false &&
          !specialTile &&
          zone?.type !== "water" &&
          zone?.type !== "beach";

        // Determine tile type with road direction
        let tileType: string = zone?.type ?? "water";
        if (specialTile) {
          tileType = "infrastructure";
        } else if (sectorIsRoad && zoneIsRoad) {
          tileType = "road_intersection";
        } else if (sectorIsRoad && zoneIsSpecial) {
          tileType = "road_special"; // 5ta crossing stays special
        } else if (sectorIsRoad && zone?.type !== "beach" && zone?.type !== "water") {
          tileType = "road_ew";
        } else if (zoneIsRoad) {
          tileType = "road_ns";
        } else if (zoneIsSpecial) {
          tileType = "road_special";
        }

        // Determine if this parcel is developed or vacant
        const developedPct = zone ? getDevelopedPct(zone, sector) : 0;
        const isDeveloped = isBuildable && rand() * 100 < developedPct;

        const parcelId = isBuildable ? `parcel-${row}-${col}` : null;

        tiles[row]![col] = {
          col,
          row,
          tileType,
          zoneId: zone?.id ?? "unknown",
          zoneName: zone?.name ?? "Desconocido",
          sectorId: sector?.id ?? "unknown",
          sectorName: sector?.name ?? STREET_NAMES[row] ?? "Desconocido",
          coloniaName: colonia?.name ?? zone?.name ?? "",
          color: zone?.color ?? "#1a6b8a",
          buildable: isBuildable,
          isSpecialTile: specialTile !== null,
          specialTileId: specialTile?.id ?? null,
          specialTileName: specialTile?.name ?? null,
          parcelId,
          isDeveloped,
        };

        // Create property entity for buildable tiles
        if (parcelId && zone) {
          const landPrice = getLandPrice(zone, sector);
          const beachDist = Math.max(0, 28 - col);
          const propertyZone = zoneTypeToPropertyZone(zone.type);

          // Use real POI name if available
          const poi = findPoiAtTile(col, row);
          const name = poi
            ? poi.name
            : colonia
              ? `${colonia.name} — Lote ${col}`
              : `${zone.name} — Lote ${row}-${col}`;

          const prop = createVacantProperty(
            parcelId,
            parcelId,
            name,
            propertyZone,
            beachDist,
            landPrice,
          );

          // If tile is "developed", mark as existing building that can be purchased
          if (isDeveloped) {
            // Derive building type from POI if available
            let buildType: PropertyEntity["type"];
            if (poi) {
              const poiTypeMap: Record<string, PropertyEntity["type"]> = {
                hotel: "hotel",
                restaurant: "commercial",
                bar: "commercial",
                shop: "commercial",
                service: "commercial",
                landmark: "mixed",
              };
              buildType = poiTypeMap[poi.category] ?? "commercial";
            } else {
              const fallbackType: PropertyEntity["type"] = propertyZone === "tourist" ? "hotel" : propertyZone;
              const availableTypes = zone.buildOptions?.length
                ? zone.buildOptions as Array<PropertyEntity["type"]>
                : [fallbackType];
              buildType = availableTypes[Math.floor(rand() * availableTypes.length)] ?? "residential";
            }

            const constructionCost = landPrice * (0.8 + rand() * 0.6);
            const totalValue = landPrice + constructionCost;
            const floors = buildType === "hotel" ? 2 + Math.floor(rand() * 3) : 1 + Math.floor(rand() * 2);
            const units = buildType === "hotel" ? floors * 5 : floors * 2;
            const rentalYield = zone.rentalYield?.shortTerm ?? zone.rentalYield?.longTerm ?? 0.06;

            // Landmarks and ~20% of developed buildings are scenery (not for sale)
            const isLandmark = poi !== null && LANDMARK_POIS.has(poi.name);
            const isScenery = isLandmark || (!poi && rand() < 0.20);

            props[parcelId] = {
              ...prop,
              type: buildType,
              status: "completed",
              ownerId: null,
              floors,
              units,
              constructionCost: Math.round(constructionCost),
              constructionProgress: 100,
              constructionTimeRemaining: 0,
              currentMarketValue: Math.round(totalValue),
              monthlyRentalIncome: Math.round(totalValue * rentalYield / 12),
              occupancyRate: 0.5 + rand() * 0.35,
              forSale: !isScenery,
            };
          } else {
            props[parcelId] = prop;
          }
        }
      }
    }

    this.tileMap = tiles;
    this.properties = props;
  }
}

export function createDataProvider(mode: GameMode, seed: number = 42): IDataProvider {
  if (mode === "simulation") {
    // Simulation mode will use Supabase — fallback to arcade for now
    return new ScenarioProvider(seed);
  }
  return new ScenarioProvider(seed);
}
