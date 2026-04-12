import * as Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { createDataProvider } from "@data/DataProvider";

/**
 * Tile colors derived from Google Maps satellite imagery of Playa del Carmen.
 * Each entry: [fill, stroke]
 */
const TILE_COLORS: Record<string, [number, number]> = {
  // Zones — based on real satellite view
  residential:    [0x8a9a78, 0x7a8a68],  // Green-gray, tropical vegetation + small buildings
  commercial:     [0xa09080, 0x908070],  // Warm gray-beige, dense urban blocks
  mixed:          [0x9a8a7a, 0x8a7a6a],  // Warm brown-gray, Gonzalo Guerrero character
  hotel:          [0x7aaaba, 0x6a9aaa],  // Blue-gray, pools and large complexes
  road:           [0x606060, 0x505050],  // Dark gray asphalt
  road_special:   [0xd4c4a0, 0xc4b490],  // Sand/beige — 5ta Avenida peatonal
  beach:          [0xddd4b8, 0xccc4a8],  // Light sand
  water:          [0x2aaabb, 0x1a9aaa],  // Caribbean turquoise
  infrastructure: [0x8a7060, 0x7a6050],  // Warm brown — muelle/terminal
  // Selection
  highlight:      [0x4a9eff, 0x4a9eff],
};

/**
 * Building colors from satellite: terracotta roofs, white/beige walls.
 * [top face, right face, left face]
 */
const BUILDING_COLORS: Record<string, { top: number; right: number; left: number; height: number }> = {
  residential:    { top: 0xc47a50, right: 0x8a5a3a, left: 0xa06a45, height: 32 },  // Terracotta roof, tan walls
  commercial:     { top: 0xb0a090, right: 0x807060, left: 0x908070, height: 40 },  // Gray roof, beige walls
  mixed:          { top: 0xb88a60, right: 0x886a40, left: 0xa07a50, height: 44 },  // Brown/tan
  hotel:          { top: 0xd0d0d0, right: 0x909090, left: 0xa0a0a0, height: 56 },  // White/cream, taller
};

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload(): void {
    // All assets are procedural
  }

  create(): void {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2, "Generando mapa...", {
        fontFamily: '"Press Start 2P"',
        fontSize: "12px",
        color: "#4a9eff",
      })
      .setOrigin(0.5);

    this.generateTileTextures();
    this.generateBuildingTextures();
    this.generateOverlayTextures();

    const provider = createDataProvider("arcade");
    this.registry.set("dataProvider", provider);

    useGameStore.getState().setPhase("main_menu");
    this.scene.start("GameScene");
  }

  private generateTileTextures(): void {
    const g = this.add.graphics();
    g.setVisible(false);

    for (const [key, [fill, stroke]] of Object.entries(TILE_COLORS)) {
      g.clear();
      const alpha = key === "highlight" ? 0.3 : 1;
      g.fillStyle(fill, alpha);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
      g.closePath(); g.fillPath();

      // Add subtle texture lines for ground tiles
      if (key !== "highlight" && key !== "water") {
        g.lineStyle(1, stroke, 0.3);
        g.strokePath();
      }

      // Water gets wave lines
      if (key === "water") {
        g.lineStyle(1, 0x3abacb, 0.3);
        g.beginPath();
        g.moveTo(30, 28); g.lineTo(50, 24); g.lineTo(70, 28);
        g.moveTo(60, 36); g.lineTo(80, 32); g.lineTo(100, 36);
        g.strokePath();
        g.lineStyle(1, stroke, 0.4);
        g.beginPath();
        g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
        g.closePath(); g.strokePath();
      }

      // Beach gets dot pattern
      if (key === "beach") {
        g.fillStyle(0xc4b498, 0.3);
        g.fillCircle(40, 28, 1); g.fillCircle(70, 20, 1);
        g.fillCircle(55, 38, 1); g.fillCircle(85, 30, 1);
        g.lineStyle(1, stroke, 0.4);
        g.beginPath();
        g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
        g.closePath(); g.strokePath();
      }

      // 5ta Avenida gets center line pattern
      if (key === "road_special") {
        g.lineStyle(1, 0xb0a080, 0.5);
        g.beginPath();
        g.moveTo(44, 22); g.lineTo(84, 42);
        g.moveTo(48, 20); g.lineTo(88, 40);
        g.strokePath();
        g.lineStyle(1, stroke, 0.5);
        g.beginPath();
        g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
        g.closePath(); g.strokePath();
      }

      if (key !== "water" && key !== "beach" && key !== "road_special") {
        g.lineStyle(1, stroke, 0.4);
        g.beginPath();
        g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
        g.closePath(); g.strokePath();
      }

      g.generateTexture(`tile_${key}`, 128, 64);
    }

    // Backward compat
    g.clear();
    g.fillStyle(0x8a9a78, 1);
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
    g.closePath(); g.fillPath();
    g.lineStyle(1, 0x7a8a68, 0.4); g.strokePath();
    g.generateTexture("tile_ground", 128, 64);

    g.destroy();
  }

  private generateBuildingTextures(): void {
    const g = this.add.graphics();
    g.setVisible(false);

    for (const [key, colors] of Object.entries(BUILDING_COLORS)) {
      g.clear();
      const bh = colors.height;

      // Top face (roof)
      g.fillStyle(colors.top, 1);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(108, 22); g.lineTo(64, 44); g.lineTo(20, 22);
      g.closePath(); g.fillPath();

      // Right face (shadow side)
      g.fillStyle(colors.right, 1);
      g.beginPath();
      g.moveTo(64, 44); g.lineTo(108, 22); g.lineTo(108, 22 + bh); g.lineTo(64, 44 + bh);
      g.closePath(); g.fillPath();

      // Left face (lit side)
      g.fillStyle(colors.left, 1);
      g.beginPath();
      g.moveTo(64, 44); g.lineTo(20, 22); g.lineTo(20, 22 + bh); g.lineTo(64, 44 + bh);
      g.closePath(); g.fillPath();

      // Window details on left face
      g.fillStyle(0xffffff, 0.15);
      const windowRows = Math.floor(bh / 12);
      for (let wy = 0; wy < windowRows; wy++) {
        const wyy = 30 + wy * 12;
        g.fillRect(30, wyy, 6, 4);
        g.fillRect(42, wyy, 6, 4);
        g.fillRect(54, wyy, 6, 4);
      }

      // Window details on right face
      for (let wy = 0; wy < windowRows; wy++) {
        const wyy = 30 + wy * 12;
        g.fillRect(72, wyy, 6, 4);
        g.fillRect(84, wyy, 6, 4);
        g.fillRect(96, wyy, 6, 4);
      }

      // Edge lines
      g.lineStyle(1, 0x000000, 0.15);
      g.beginPath();
      g.moveTo(64, 44); g.lineTo(64, 44 + bh);
      g.moveTo(20, 22); g.lineTo(20, 22 + bh);
      g.moveTo(108, 22); g.lineTo(108, 22 + bh);
      g.strokePath();

      g.generateTexture(`building_${key}`, 128, 44 + bh);
    }

    // Infrastructure (ferry terminal) — larger, distinctive
    g.clear();
    const ih = 40;
    g.fillStyle(0xb09070, 1);
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(108, 22); g.lineTo(64, 44); g.lineTo(20, 22);
    g.closePath(); g.fillPath();
    g.fillStyle(0x806040, 1);
    g.beginPath();
    g.moveTo(64, 44); g.lineTo(108, 22); g.lineTo(108, 22 + ih); g.lineTo(64, 44 + ih);
    g.closePath(); g.fillPath();
    g.fillStyle(0x907050, 1);
    g.beginPath();
    g.moveTo(64, 44); g.lineTo(20, 22); g.lineTo(20, 22 + ih); g.lineTo(64, 44 + ih);
    g.closePath(); g.fillPath();
    // Flag
    g.fillStyle(0x4a9eff, 1);
    g.fillRect(60, 0, 3, 14);
    g.fillStyle(0xef4444, 1);
    g.fillRect(63, 2, 10, 6);
    g.generateTexture("building_infrastructure", 128, 44 + ih);

    g.destroy();
  }

  private generateOverlayTextures(): void {
    const g = this.add.graphics();
    g.setVisible(false);

    const overlays: Record<string, { color: number; fillAlpha: number }> = {
      owned:         { color: 0x4a9eff, fillAlpha: 0.12 },
      construction:  { color: 0xf59e0b, fillAlpha: 0.12 },
      rented:        { color: 0x22c55e, fillAlpha: 0.12 },
    };

    for (const [key, { color, fillAlpha }] of Object.entries(overlays)) {
      g.clear();
      g.fillStyle(color, fillAlpha);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
      g.closePath(); g.fillPath();
      g.lineStyle(2, color, 0.8);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
      g.closePath(); g.strokePath();
      g.generateTexture(`overlay_${key}`, 128, 64);
    }

    g.destroy();
  }
}
