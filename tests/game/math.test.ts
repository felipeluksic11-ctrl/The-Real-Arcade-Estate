import { describe, it, expect } from "vitest";
import { tileToScreen, screenToTile, seededRandom, clamp } from "@utils/math";

describe("Isometric Math", () => {
  it("converts tile (0,0) to screen origin", () => {
    const { x, y } = tileToScreen(0, 0);
    expect(x).toBe(0);
    expect(y).toBe(0);
  });

  it("converts tile (1,0) correctly", () => {
    const { x, y } = tileToScreen(1, 0);
    expect(x).toBe(64); // TILE_HALF_W
    expect(y).toBe(32); // TILE_HALF_H
  });

  it("converts tile (0,1) correctly", () => {
    const { x, y } = tileToScreen(0, 1);
    expect(x).toBe(-64);
    expect(y).toBe(32);
  });

  it("round-trips tile→screen→tile", () => {
    const col = 5;
    const row = 3;
    const { x, y } = tileToScreen(col, row);
    const result = screenToTile(x, y);
    expect(result.col).toBe(col);
    expect(result.row).toBe(row);
  });
});

describe("Seeded Random", () => {
  it("produces deterministic sequence from same seed", () => {
    const rng1 = seededRandom(42);
    const rng2 = seededRandom(42);
    const seq1 = Array.from({ length: 10 }, () => rng1());
    const seq2 = Array.from({ length: 10 }, () => rng2());
    expect(seq1).toEqual(seq2);
  });

  it("produces values between 0 and 1", () => {
    const rng = seededRandom(123);
    for (let i = 0; i < 100; i++) {
      const val = rng();
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(1);
    }
  });

  it("produces different values for different seeds", () => {
    const rng1 = seededRandom(1);
    const rng2 = seededRandom(2);
    const v1 = rng1();
    const v2 = rng2();
    expect(v1).not.toBe(v2);
  });
});

describe("clamp", () => {
  it("clamps below min", () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });

  it("clamps above max", () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it("returns value when in range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
});
