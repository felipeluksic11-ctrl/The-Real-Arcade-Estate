/**
 * Manual POI placements for the compact 19×11 grid.
 * Maps iconic Playa del Carmen businesses to specific tile positions.
 */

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
  "La Bodeguita del Medio Playa del Carmen",
]);

const MANUAL_POIS: MappedPoi[] = [
  // === North blocks (rows 1-4) ===
  // Gonzalo Guerrero NW block
  { name: "Ah Cacao Chocolate Café", category: "restaurant", detail: "café/chocolate", rating: 4.6, ratingCount: 1800, priceLevel: "$$", col: 1, row: 2 },

  // 5ta commercial west (cols 4-6)
  { name: "Starbucks", category: "shop", detail: "café", rating: 4.2, ratingCount: 1200, priceLevel: "$$", col: 5, row: 1 },
  { name: "Coco Bongo", category: "bar", detail: "club/espectáculo", rating: 4.5, ratingCount: 8500, priceLevel: "$$$", col: 4, row: 3 },

  // 5ta commercial east (cols 8-10)
  { name: "Quinta Alegría Shopping Mall", category: "shop", detail: "centro comercial", rating: 4.1, ratingCount: 3200, priceLevel: "$$", col: 9, row: 2 },

  // Hotel zone NE (cols 12-14)
  { name: "Hilton Playa del Carmen", category: "hotel", detail: "5★ 524 hab", rating: 4.5, ratingCount: 5600, priceLevel: "$$$$", col: 13, row: 2 },
  { name: "Panama Jack Resorts Gran Porto", category: "hotel", detail: "5★ 287 hab", rating: 4.3, ratingCount: 4100, priceLevel: "$$$", col: 12, row: 4 },

  // === South blocks (rows 6-9) ===
  // Gonzalo Guerrero SW block
  { name: "La Bodeguita del Medio Playa del Carmen", category: "restaurant", detail: "cubana", rating: 4.4, ratingCount: 2800, priceLevel: "$$", col: 1, row: 7 },
  { name: "Señor Frogs", category: "bar", detail: "bar/restaurante", rating: 4.0, ratingCount: 3500, priceLevel: "$$", col: 0, row: 9 },

  // 5ta commercial west south (cols 4-6)
  { name: "Blue Parrot", category: "bar", detail: "beach club", rating: 4.2, ratingCount: 4200, priceLevel: "$$$", col: 5, row: 7 },

  // 5ta commercial east south (cols 8-10)
  { name: "La Santanera", category: "bar", detail: "club/terraza", rating: 4.3, ratingCount: 1800, priceLevel: "$$$", col: 8, row: 8 },
  { name: "Paseo del Carmen Shopping Mall", category: "shop", detail: "centro comercial", rating: 4.0, ratingCount: 2100, priceLevel: "$$", col: 10, row: 6 },

  // Hotel zone SE (cols 12-14)
  { name: "The Fives Downtown", category: "hotel", detail: "4★ boutique", rating: 4.4, ratingCount: 1900, priceLevel: "$$$", col: 13, row: 7 },
];

/**
 * Get all POIs mapped to tile coordinates.
 */
export function getMappedPois(): MappedPoi[] {
  return MANUAL_POIS;
}

/**
 * Find a POI at a specific tile.
 */
export function findPoiAtTile(col: number, row: number): MappedPoi | null {
  return MANUAL_POIS.find((p) => p.col === col && p.row === row) ?? null;
}

/**
 * Find all POIs near a tile within a given radius.
 */
export function findPoisNearTile(col: number, row: number, radius: number = 1): MappedPoi[] {
  return MANUAL_POIS.filter(
    (p) => Math.abs(p.col - col) <= radius && Math.abs(p.row - row) <= radius,
  );
}
