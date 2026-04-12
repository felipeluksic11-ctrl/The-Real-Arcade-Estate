import { TILE_HALF_W, TILE_HALF_H } from "@config/constants";

export function tileToScreen(
  col: number,
  row: number,
): { x: number; y: number } {
  return {
    x: (col - row) * TILE_HALF_W,
    y: (col + row) * TILE_HALF_H,
  };
}

export function screenToTile(
  worldX: number,
  worldY: number,
): { col: number; row: number } {
  const col = Math.floor(
    (worldX / TILE_HALF_W + worldY / TILE_HALF_H) / 2,
  );
  const row = Math.floor(
    (worldY / TILE_HALF_H - worldX / TILE_HALF_W) / 2,
  );
  return { col, row };
}

/**
 * Seeded pseudo-random number generator (mulberry32).
 * Returns a function that produces deterministic floats in [0, 1).
 */
export function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
