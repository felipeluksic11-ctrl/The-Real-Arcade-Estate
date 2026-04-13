/**
 * Maps game tile types to Kenney spritesheet frames.
 *
 * Atlas keys loaded in PreloadScene:
 *   "cityTiles"     — ground tiles (roads, terrain, sidewalks)
 *   "buildingTiles"  — modular building pieces (base, floor, roof)
 *   "cityDetails"    — decorative details (trees, benches, lights)
 *
 * Strategy:
 *   - Kenney tiles for roads (with lane markings and direction)
 *   - Kenney sidewalk tiles for buildable zones
 *   - Procedural fallback for water, beach, road_special (custom look)
 */

// --- Ground tile mapping ---

const GROUND_FRAMES: Record<string, string[]> = {
  // All ground tiles use procedural flat diamonds for cohesive look.
  // Kenney tiles reserved for future building compositions and details.
};

/**
 * Get a Kenney ground-tile frame for a game tile type.
 * Returns null for types that should use procedural fallback.
 */
export function getGroundFrame(
  tileType: string,
  col: number,
  row: number,
): { atlas: string; frame: string } | null {
  const frames = GROUND_FRAMES[tileType];
  if (!frames || frames.length === 0) return null;
  const index = (col * 7 + row * 13) % frames.length;
  return { atlas: "cityTiles", frame: frames[index]! };
}

// --- Building tile mapping ---

interface BuildingComposition {
  base: string;
  floor: string;
  roof: string;
}

const BUILDING_COMPOSITIONS: Record<string, BuildingComposition> = {
  residential: {
    base:  "buildingTiles_001.png",
    floor: "buildingTiles_001.png",
    roof:  "buildingTiles_070.png",
  },
  commercial: {
    base:  "buildingTiles_010.png",
    floor: "buildingTiles_000.png",
    roof:  "buildingTiles_070.png",
  },
  mixed: {
    base:  "buildingTiles_040.png",
    floor: "buildingTiles_001.png",
    roof:  "buildingTiles_071.png",
  },
  hotel: {
    base:  "buildingTiles_010.png",
    floor: "buildingTiles_002.png",
    roof:  "buildingTiles_072.png",
  },
};

export function getBuildingComposition(propertyType: string): BuildingComposition | null {
  return BUILDING_COMPOSITIONS[propertyType] ?? BUILDING_COMPOSITIONS["residential"] ?? null;
}

// --- Detail sprites ---

const DETAIL_FRAMES: Record<string, { atlas: string; frame: string }> = {
  bench:       { atlas: "cityDetails", frame: "cityDetails_000.png" },
  tree:        { atlas: "cityDetails", frame: "cityDetails_001.png" },
  streetLight: { atlas: "cityDetails", frame: "cityDetails_002.png" },
  busStop:     { atlas: "cityDetails", frame: "cityDetails_003.png" },
  fence:       { atlas: "cityDetails", frame: "cityDetails_004.png" },
};

export function getDetailFrame(detailType: string): { atlas: string; frame: string } | null {
  return DETAIL_FRAMES[detailType] ?? null;
}
