import poisData from "./scenarios/playa-pois.json";

interface Poi {
  name: string;
  type?: string;
  cuisine?: string;
  stars?: number;
  rooms?: number;
  rating?: number;
  ratingCount?: number;
  priceLevel?: string;
  lat: number;
  lon: number;
}

interface MappedPoi {
  name: string;
  category: "hotel" | "restaurant" | "bar" | "shop" | "service" | "landmark";
  detail: string;
  rating: number | null;
  ratingCount: number;
  priceLevel: string | null;
  col: number;
  row: number;
}

/**
 * Map real-world GPS coordinates to our isometric tile grid.
 *
 * Our grid:
 *   Columns 0-39 = West to East (lon: ~-87.076 to ~-87.066)
 *   Rows 0-31    = North to South (lat: ~20.637 to ~20.625)
 */

const LON_MIN = -87.076;
const LON_MAX = -87.066;
const LAT_MAX = 20.637;  // North = row 0
const LAT_MIN = 20.625;  // South = row 31

const MAP_COLS = 40;
const MAP_ROWS = 32;

function gpsToTile(lat: number, lon: number): { col: number; row: number } | null {
  const col = Math.round(((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_COLS - 1));
  const row = Math.round(((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_ROWS - 1));

  if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return null;
  return { col, row };
}

function mapPois(items: Poi[], category: MappedPoi["category"], detailFn: (p: Poi) => string): MappedPoi[] {
  const results: MappedPoi[] = [];
  for (const poi of items) {
    const tile = gpsToTile(poi.lat, poi.lon);
    if (!tile) continue;
    results.push({
      name: poi.name,
      category,
      detail: detailFn(poi),
      rating: poi.rating ?? null,
      ratingCount: poi.ratingCount ?? 0,
      priceLevel: poi.priceLevel ?? null,
      col: tile.col,
      row: tile.row,
    });
  }
  return results;
}

/** Iconic businesses that are scenery — not for sale */
export const LANDMARK_POIS = new Set([
  "Hilton Playa del Carmen",
  "Panama Jack Resorts Gran Porto",
  "Coco Bongo",
  "Blue Parrot",
  "La Santanera",
  "Señor Frogs",
  "Starbucks",
  "Quinta Alegría Shopping Mall",
  "Paseo del Carmen Shopping Mall",
  "Calle Corazón",
  "La Bodeguita del Medio Playa del Carmen",
  "Terminal Ferry Cozumel",
]);

let _cachedPois: MappedPoi[] | null = null;

/**
 * Get all real-world POIs mapped to tile coordinates.
 */
export function getMappedPois(): MappedPoi[] {
  if (_cachedPois) return _cachedPois;

  const ratingStr = (p: Poi) => p.rating ? ` ${p.rating}★` : "";
  const priceStr = (p: Poi) => p.priceLevel ? ` ${p.priceLevel}` : "";

  const all: MappedPoi[] = [
    ...mapPois(
      poisData.hotels as Poi[],
      "hotel",
      (p) => `${p.stars ?? "?"}★ ${p.rooms ?? "?"} hab${ratingStr(p)}${priceStr(p)}`,
    ),
    ...mapPois(
      poisData.restaurants as Poi[],
      "restaurant",
      (p) => `${p.cuisine ?? "restaurante"}${ratingStr(p)}${priceStr(p)}`,
    ),
    ...mapPois(
      poisData.bars_clubs as Poi[],
      "bar",
      (p) => `${p.type ?? "bar"}${ratingStr(p)}${priceStr(p)}`,
    ),
    ...mapPois(
      poisData.shops as Poi[],
      "shop",
      (p) => `${p.type ?? "tienda"}${ratingStr(p)}`,
    ),
    ...mapPois(
      poisData.services as Poi[],
      "service",
      (p) => `${p.type ?? "servicio"}${ratingStr(p)}`,
    ),
    ...mapPois(
      poisData.landmarks as Poi[],
      "landmark",
      (p) => p.type ?? "punto de interés",
    ),
  ];

  _cachedPois = all;
  return all;
}

/**
 * Find a POI near a given tile (exact match or within 1 tile radius).
 */
export function findPoiAtTile(col: number, row: number): MappedPoi | null {
  const pois = getMappedPois();
  // Exact match first
  const exact = pois.find((p) => p.col === col && p.row === row);
  if (exact) return exact;
  return null;
}

/**
 * Find all POIs at or near a tile.
 */
export function findPoisNearTile(col: number, row: number, radius: number = 1): MappedPoi[] {
  const pois = getMappedPois();
  return pois.filter(
    (p) => Math.abs(p.col - col) <= radius && Math.abs(p.row - row) <= radius,
  );
}
