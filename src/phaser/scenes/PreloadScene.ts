import * as Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { createDataProvider } from "@data/DataProvider";

// --- Tile ground colors ---

const TILE_COLORS: Record<string, [number, number]> = {
  residential:    [0x8a9a78, 0x7a8a68],
  commercial:     [0xa09080, 0x908070],
  mixed:          [0x9a8a7a, 0x8a7a6a],
  hotel:          [0x7aaaba, 0x6a9aaa],
  road:           [0x606060, 0x505050],
  road_special:   [0xd4c4a0, 0xc4b490],
  beach:          [0xddd4b8, 0xccc4a8],
  water:          [0x2aaabb, 0x1a9aaa],
  infrastructure: [0x8a7060, 0x7a6050],
  highlight:      [0x4a9eff, 0x4a9eff],
};

// --- Building palettes by type ---

interface BuildingPalette {
  roof: number;
  wallLight: number;
  wallDark: number;
  windowColor: number;
  windowAlpha: number;
}

const PALETTES: Record<string, BuildingPalette> = {
  residential:  { roof: 0xc47a50, wallLight: 0xa06a45, wallDark: 0x8a5a3a, windowColor: 0xffffee, windowAlpha: 0.2 },
  commercial:   { roof: 0xb0a090, wallLight: 0x908070, wallDark: 0x706050, windowColor: 0xaaddff, windowAlpha: 0.25 },
  mixed:        { roof: 0xb88a60, wallLight: 0xa07a50, wallDark: 0x886a40, windowColor: 0xffffee, windowAlpha: 0.2 },
  hotel:        { roof: 0xd8d8d8, wallLight: 0xb0b0b0, wallDark: 0x909090, windowColor: 0x88ccff, windowAlpha: 0.3 },
};

// --- Landmark configurations ---

interface LandmarkConfig {
  floors: number;
  roofColor: number;
  wallLight: number;
  wallDark: number;
  accentColor: number;
  accentHeight: number;
  hasPool: boolean;
}

const LANDMARK_CONFIGS: Record<string, LandmarkConfig> = {
  "Hilton Playa del Carmen":       { floors: 7, roofColor: 0xe0e0e0, wallLight: 0xc0c0c0, wallDark: 0x8a8a8a, accentColor: 0x2060a0, accentHeight: 8, hasPool: true },
  "Panama Jack Resorts Gran Porto": { floors: 6, roofColor: 0xd0c8b0, wallLight: 0xb0a890, wallDark: 0x908878, accentColor: 0xd4a843, accentHeight: 6, hasPool: true },
  "Coco Bongo":                     { floors: 3, roofColor: 0x3a1a4a, wallLight: 0x5a2a6a, wallDark: 0x2a0a3a, accentColor: 0xf0e020, accentHeight: 10, hasPool: false },
  "Blue Parrot":                    { floors: 2, roofColor: 0x2060a0, wallLight: 0x3070b0, wallDark: 0x105090, accentColor: 0x30c0f0, accentHeight: 6, hasPool: false },
  "La Santanera":                   { floors: 2, roofColor: 0x801020, wallLight: 0xa02030, wallDark: 0x600818, accentColor: 0xf04060, accentHeight: 6, hasPool: false },
  "Starbucks":                      { floors: 1, roofColor: 0x1a6030, wallLight: 0x2a7040, wallDark: 0x0a4020, accentColor: 0x40c060, accentHeight: 4, hasPool: false },
  "La Bodeguita del Medio Playa del Carmen": { floors: 2, roofColor: 0xc08040, wallLight: 0xd09050, wallDark: 0xa07030, accentColor: 0xf0d060, accentHeight: 6, hasPool: false },
  "Señor Frogs":                    { floors: 2, roofColor: 0x20a040, wallLight: 0x30b050, wallDark: 0x108030, accentColor: 0xf0f020, accentHeight: 8, hasPool: false },
  "Quinta Alegría Shopping Mall":   { floors: 3, roofColor: 0xb0a8a0, wallLight: 0xc0b8b0, wallDark: 0x908880, accentColor: 0xe0d0c0, accentHeight: 4, hasPool: false },
  "Paseo del Carmen Shopping Mall": { floors: 2, roofColor: 0xa09888, wallLight: 0xb0a898, wallDark: 0x908878, accentColor: 0xc0b8a8, accentHeight: 4, hasPool: false },
  "Calle Corazón":                  { floors: 2, roofColor: 0xc04040, wallLight: 0xb03838, wallDark: 0x902828, accentColor: 0xf06060, accentHeight: 4, hasPool: false },
  "Terminal Ferry Cozumel":         { floors: 2, roofColor: 0x8090a0, wallLight: 0x7080a0, wallDark: 0x506080, accentColor: 0x4a9eff, accentHeight: 12, hasPool: false },
};

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload(): void {}

  create(): void {
    const { width, height } = this.scale;
    this.add.text(width / 2, height / 2, "Generando mapa...", {
      fontFamily: '"Press Start 2P"', fontSize: "12px", color: "#4a9eff",
    }).setOrigin(0.5);

    this.generateTileTextures();
    this.generateGenericBuildings();
    this.generateLandmarkBuildings();
    this.generateOverlayTextures();
    this.generateScaffoldTexture();

    const provider = createDataProvider("arcade");
    this.registry.set("dataProvider", provider);

    useGameStore.getState().setPhase("main_menu");
    this.scene.start("GameScene");
  }

  // --- Tile textures ---

  private generateTileTextures(): void {
    const g = this.add.graphics().setVisible(false);

    for (const [key, [fill, stroke]] of Object.entries(TILE_COLORS)) {
      g.clear();
      const alpha = key === "highlight" ? 0.3 : 1;
      this.drawDiamond(g, fill, alpha, stroke, key === "highlight" ? 2 : 1);

      if (key === "water") {
        g.lineStyle(1, 0x3abacb, 0.3);
        g.beginPath();
        g.moveTo(30, 28); g.lineTo(50, 24); g.lineTo(70, 28);
        g.moveTo(60, 36); g.lineTo(80, 32); g.lineTo(100, 36);
        g.strokePath();
      }
      if (key === "beach") {
        g.fillStyle(0xc4b498, 0.3);
        g.fillCircle(40, 28, 1); g.fillCircle(70, 20, 1);
        g.fillCircle(55, 38, 1); g.fillCircle(85, 30, 1);
      }
      if (key === "road_special") {
        g.lineStyle(1, 0xb0a080, 0.5);
        g.beginPath();
        g.moveTo(44, 22); g.lineTo(84, 42);
        g.moveTo(48, 20); g.lineTo(88, 40);
        g.strokePath();
      }

      g.generateTexture(`tile_${key}`, 128, 64);
    }

    // Compat
    g.clear();
    this.drawDiamond(g, 0x8a9a78, 1, 0x7a8a68, 1);
    g.generateTexture("tile_ground", 128, 64);

    g.destroy();
  }

  // --- Generic building variants ---

  private generateGenericBuildings(): void {
    const g = this.add.graphics().setVisible(false);

    for (const [type, palette] of Object.entries(PALETTES)) {
      // Generate 3 height variants per type (small, medium, tall)
      const floorCounts = type === "hotel" ? [3, 5, 7] : [2, 3, 5];

      for (let vi = 0; vi < floorCounts.length; vi++) {
        const floors = floorCounts[vi]!;
        const key = `building_${type}_${vi}`;
        const bh = 20 + floors * 10;
        const width = vi === 2 ? 0.85 : vi === 1 ? 0.75 : 0.65;

        g.clear();
        this.drawBuilding(g, bh, width, palette, floors, type === "hotel" && floors >= 5);
        g.generateTexture(key, 128, 44 + bh);
      }

      // Also keep backward compat key
      g.clear();
      const bh = 20 + 3 * 10;
      this.drawBuilding(g, bh, 0.75, palette, 3, false);
      g.generateTexture(`building_${type}`, 128, 44 + bh);
    }

    // Infrastructure fallback
    g.clear();
    this.drawBuilding(g, 40, 0.8, {
      roof: 0xb09070, wallLight: 0x907050, wallDark: 0x806040,
      windowColor: 0xffffff, windowAlpha: 0.15,
    }, 3, false);
    g.fillStyle(0x4a9eff, 1);
    g.fillRect(60, 0, 3, 14);
    g.fillStyle(0xef4444, 1);
    g.fillRect(63, 2, 10, 6);
    g.generateTexture("building_infrastructure", 128, 84);

    g.destroy();
  }

  // --- Landmark buildings ---

  private generateLandmarkBuildings(): void {
    const g = this.add.graphics().setVisible(false);

    for (const [name, config] of Object.entries(LANDMARK_CONFIGS)) {
      const key = `landmark_${name.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase()}`;
      const bh = 20 + config.floors * 10;
      const palette: BuildingPalette = {
        roof: config.roofColor,
        wallLight: config.wallLight,
        wallDark: config.wallDark,
        windowColor: 0xaaddff,
        windowAlpha: 0.3,
      };

      g.clear();
      this.drawBuilding(g, bh, 0.9, palette, config.floors, config.hasPool);

      // Accent stripe at top
      if (config.accentHeight > 0) {
        g.fillStyle(config.accentColor, 0.8);
        // Left face accent stripe
        const ay = 44;
        g.fillRect(20, ay, 44, config.accentHeight);
        // Right face accent stripe
        g.fillRect(64, ay, 44, config.accentHeight);
      }

      g.generateTexture(key, 128, 44 + bh);
    }

    g.destroy();
  }

  // --- Scaffold (under construction) ---

  private generateScaffoldTexture(): void {
    const g = this.add.graphics().setVisible(false);
    const bh = 40;

    // Wireframe box
    g.lineStyle(2, 0xd4a843, 0.7);
    // Top face outline
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(108, 22); g.lineTo(64, 44); g.lineTo(20, 22);
    g.closePath(); g.strokePath();
    // Vertical edges
    g.beginPath();
    g.moveTo(20, 22); g.lineTo(20, 22 + bh);
    g.moveTo(64, 44); g.lineTo(64, 44 + bh);
    g.moveTo(108, 22); g.lineTo(108, 22 + bh);
    g.strokePath();
    // Bottom face
    g.beginPath();
    g.moveTo(20, 22 + bh); g.lineTo(64, 44 + bh); g.lineTo(108, 22 + bh);
    g.strokePath();
    // Cross-bracing diagonals
    g.lineStyle(1, 0xf59e0b, 0.5);
    g.beginPath();
    g.moveTo(20, 22); g.lineTo(64, 44 + bh);
    g.moveTo(64, 44); g.lineTo(20, 22 + bh);
    g.moveTo(64, 44); g.lineTo(108, 22 + bh);
    g.moveTo(108, 22); g.lineTo(64, 44 + bh);
    g.strokePath();

    g.generateTexture("building_scaffold", 128, 44 + bh);
    g.destroy();
  }

  // --- Overlays ---

  private generateOverlayTextures(): void {
    const g = this.add.graphics().setVisible(false);

    const overlays: Record<string, { color: number; fillAlpha: number }> = {
      owned:        { color: 0x4a9eff, fillAlpha: 0.12 },
      construction: { color: 0xf59e0b, fillAlpha: 0.12 },
      rented:       { color: 0x22c55e, fillAlpha: 0.12 },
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

  // --- Drawing helpers ---

  private drawDiamond(g: Phaser.GameObjects.Graphics, fill: number, alpha: number, stroke: number, lineWidth: number): void {
    g.fillStyle(fill, alpha);
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
    g.closePath(); g.fillPath();
    g.lineStyle(lineWidth, stroke, 0.4);
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
    g.closePath(); g.strokePath();
  }

  private drawBuilding(
    g: Phaser.GameObjects.Graphics,
    bh: number,
    widthFactor: number,
    palette: BuildingPalette,
    floors: number,
    hasPool: boolean,
  ): void {
    const hw = Math.round(44 * widthFactor);
    const left = 64 - hw;
    const right = 64 + hw;
    const topY = 22 - Math.round(hw * 0.5);
    const midY = 44;

    // Top face (roof)
    g.fillStyle(palette.roof, 1);
    g.beginPath();
    g.moveTo(64, topY); g.lineTo(right, 22); g.lineTo(64, midY); g.lineTo(left, 22);
    g.closePath(); g.fillPath();

    // Pool on roof for large hotels
    if (hasPool) {
      g.fillStyle(0x40a0d0, 0.7);
      g.fillRect(50, topY + 8, 28, 10);
    }

    // Right face (darker)
    g.fillStyle(palette.wallDark, 1);
    g.beginPath();
    g.moveTo(64, midY); g.lineTo(right, 22); g.lineTo(right, 22 + bh); g.lineTo(64, midY + bh);
    g.closePath(); g.fillPath();

    // Left face (lighter)
    g.fillStyle(palette.wallLight, 1);
    g.beginPath();
    g.moveTo(64, midY); g.lineTo(left, 22); g.lineTo(left, 22 + bh); g.lineTo(64, midY + bh);
    g.closePath(); g.fillPath();

    // Windows
    const windowRows = Math.min(floors, Math.floor(bh / 12));
    g.fillStyle(palette.windowColor, palette.windowAlpha);

    for (let wy = 0; wy < windowRows; wy++) {
      const wyy = midY + 4 + wy * 12;
      // Left face windows
      const lStep = (right - 64) / 4;
      for (let wx = 0; wx < 3; wx++) {
        g.fillRect(left + 6 + wx * Math.round(lStep), wyy, 5, 4);
      }
      // Right face windows
      for (let wx = 0; wx < 3; wx++) {
        g.fillRect(66 + wx * Math.round(lStep), wyy, 5, 4);
      }
    }

    // Edge lines
    g.lineStyle(1, 0x000000, 0.12);
    g.beginPath();
    g.moveTo(64, midY); g.lineTo(64, midY + bh);
    g.moveTo(left, 22); g.lineTo(left, 22 + bh);
    g.moveTo(right, 22); g.lineTo(right, 22 + bh);
    g.strokePath();
  }
}
