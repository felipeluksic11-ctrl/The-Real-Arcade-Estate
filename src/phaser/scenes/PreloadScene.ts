import * as Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { createDataProvider } from "@data/DataProvider";
import { TILE_WIDTH, TILE_HEIGHT, TILE_HALF_W, TILE_HALF_H } from "@config/constants";

// --- Tile ground colors ---

const TILE_COLORS: Record<string, [number, number]> = {
  residential:      [0xa8c090, 0x98b080],  // soft green — gardens
  commercial:       [0xd4c8a8, 0xc4b898],  // warm sand — plazas
  mixed:            [0xc0b898, 0xb0a888],  // warm beige
  hotel:            [0x90c8d8, 0x80b8c8],  // tropical blue-teal
  road:             [0x707070, 0x606060],
  road_ns:          [0x707070, 0x606060],
  road_ew:          [0x707070, 0x606060],
  road_intersection:[0x686868, 0x585858],
  road_special:     [0xe8d8a0, 0xd8c890],  // golden 5ta Avenida
  beach:            [0xf0e8c8, 0xe0d8b8],  // bright warm sand
  water:            [0x30c8e0, 0x20b8d0],  // Caribbean turquoise
  infrastructure:   [0xb0a090, 0xa09080],
  highlight:        [0x4a9eff, 0x4a9eff],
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
  residential:  { roof: 0xd89060, wallLight: 0xc8a880, wallDark: 0xa08868, windowColor: 0xffffee, windowAlpha: 0.25 },
  commercial:   { roof: 0xd0c0a0, wallLight: 0xc0b090, wallDark: 0xa09878, windowColor: 0xbbddff, windowAlpha: 0.3 },
  mixed:        { roof: 0xd0a070, wallLight: 0xc09878, wallDark: 0xa08060, windowColor: 0xffffee, windowAlpha: 0.25 },
  hotel:        { roof: 0xe8e8e8, wallLight: 0xd0d0d0, wallDark: 0xb0b0b0, windowColor: 0x99ddff, windowAlpha: 0.35 },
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
  "Hilton Playa del Carmen":       { floors: 4, roofColor: 0xe0e0e0, wallLight: 0xc0c0c0, wallDark: 0x9a9a9a, accentColor: 0x4080c0, accentHeight: 4, hasPool: true },
  "Panama Jack Resorts Gran Porto": { floors: 3, roofColor: 0xd0c8b0, wallLight: 0xb0a890, wallDark: 0x908878, accentColor: 0xd4a843, accentHeight: 3, hasPool: true },
  "Coco Bongo":                     { floors: 2, roofColor: 0x4a2a5a, wallLight: 0x6a3a7a, wallDark: 0x3a1a4a, accentColor: 0xe0d040, accentHeight: 4, hasPool: false },
  "Blue Parrot":                    { floors: 2, roofColor: 0x3070b0, wallLight: 0x4080c0, wallDark: 0x2060a0, accentColor: 0x50d0f0, accentHeight: 3, hasPool: false },
  "La Santanera":                   { floors: 2, roofColor: 0x902030, wallLight: 0xb03040, wallDark: 0x701020, accentColor: 0xe06070, accentHeight: 3, hasPool: false },
  "Starbucks":                      { floors: 1, roofColor: 0x2a7040, wallLight: 0x3a8050, wallDark: 0x1a5030, accentColor: 0x50c070, accentHeight: 3, hasPool: false },
  "La Bodeguita del Medio Playa del Carmen": { floors: 2, roofColor: 0xc08040, wallLight: 0xd09050, wallDark: 0xa07030, accentColor: 0xe0c060, accentHeight: 3, hasPool: false },
  "Señor Frogs":                    { floors: 2, roofColor: 0x30b050, wallLight: 0x40c060, wallDark: 0x209040, accentColor: 0xe0e040, accentHeight: 4, hasPool: false },
  "Quinta Alegría Shopping Mall":   { floors: 2, roofColor: 0xb0a8a0, wallLight: 0xc0b8b0, wallDark: 0x908880, accentColor: 0xd0c8c0, accentHeight: 3, hasPool: false },
  "Paseo del Carmen Shopping Mall": { floors: 2, roofColor: 0xa09888, wallLight: 0xb0a898, wallDark: 0x908878, accentColor: 0xc0b8a8, accentHeight: 3, hasPool: false },
  "Calle Corazón":                  { floors: 2, roofColor: 0xc04040, wallLight: 0xb03838, wallDark: 0x902828, accentColor: 0xf06060, accentHeight: 4, hasPool: false },
  "Terminal Ferry Cozumel":         { floors: 2, roofColor: 0x8090a0, wallLight: 0x7080a0, wallDark: 0x506080, accentColor: 0x4a9eff, accentHeight: 12, hasPool: false },
};

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload(): void {
    // Load Kenney spritesheets
    this.load.atlasXML(
      "cityTiles",
      "assets/kenney/cityTiles_sheet.png",
      "assets/kenney/cityTiles_sheet.xml",
    );
    this.load.atlasXML(
      "buildingTiles",
      "assets/kenney/buildings/buildingTiles_sheet.png",
      "assets/kenney/buildings/buildingTiles_sheet.xml",
    );
    this.load.atlasXML(
      "cityDetails",
      "assets/kenney/cityDetails_sheet.png",
      "assets/kenney/cityDetails_sheet.xml",
    );
  }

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
    this.generateDetailTextures();
    this.generateVehicleTextures();
    this.generatePedestrianTextures();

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

      // Road lane markings (dashed center line)
      if (key === "road_ns") {
        g.lineStyle(1, 0xc0c0c0, 0.6);
        g.beginPath();
        // Diagonal dashes along NW-SE direction
        g.moveTo(56, 16); g.lineTo(50, 19);
        g.moveTo(62, 23); g.lineTo(56, 26);
        g.moveTo(68, 30); g.lineTo(62, 33);
        g.moveTo(74, 37); g.lineTo(68, 40);
        g.moveTo(80, 44); g.lineTo(74, 47);
        g.strokePath();
      }
      if (key === "road_ew") {
        g.lineStyle(1, 0xc0c0c0, 0.6);
        g.beginPath();
        // Diagonal dashes along NE-SW direction
        g.moveTo(56, 19); g.lineTo(62, 16);
        g.moveTo(62, 26); g.lineTo(68, 23);
        g.moveTo(68, 33); g.lineTo(74, 30);
        g.moveTo(74, 40); g.lineTo(80, 37);
        g.strokePath();
      }
      if (key === "road_intersection") {
        // Crosswalk marks
        g.lineStyle(1, 0xd0d0d0, 0.4);
        g.beginPath();
        g.moveTo(55, 22); g.lineTo(77, 22);
        g.moveTo(55, 44); g.lineTo(77, 44);
        g.strokePath();
      }
      if (key === "water") {
        g.lineStyle(1, 0x50d8f0, 0.4);
        g.beginPath();
        g.moveTo(31, 29); g.lineTo(52, 25); g.lineTo(72, 29);
        g.moveTo(62, 37); g.lineTo(82, 33); g.lineTo(103, 37);
        g.strokePath();
      }
      if (key === "beach") {
        g.fillStyle(0xd8c8a0, 0.4);
        g.fillCircle(41, 29, 1.5); g.fillCircle(72, 21, 1);
        g.fillCircle(57, 39, 1); g.fillCircle(88, 31, 1.5);
      }
      if (key === "road_special") {
        // 5ta Avenida — decorative cobblestone pattern
        g.lineStyle(1, 0xc8b880, 0.4);
        g.beginPath();
        g.moveTo(45, 23); g.lineTo(87, 43);
        g.moveTo(49, 21); g.lineTo(91, 41);
        g.strokePath();
        // Small diamond accents
        g.fillStyle(0xd0c090, 0.3);
        g.fillCircle(TILE_HALF_W, TILE_HALF_H, 2);
        g.fillCircle(TILE_HALF_W - 10, TILE_HALF_H - 5, 1.5);
        g.fillCircle(TILE_HALF_W + 10, TILE_HALF_H + 5, 1.5);
      }

      g.generateTexture(`tile_${key}`, TILE_WIDTH, TILE_HEIGHT);
    }

    // Compat
    g.clear();
    this.drawDiamond(g, 0x8a9a78, 1, 0x7a8a68, 1);
    g.generateTexture("tile_ground", TILE_WIDTH, TILE_HEIGHT);

    g.destroy();
  }

  // --- Generic building variants ---

  private generateGenericBuildings(): void {
    const g = this.add.graphics().setVisible(false);

    for (const [type, palette] of Object.entries(PALETTES)) {
      // Generate 3 height variants per type (small, medium, tall)
      const floorCounts = type === "hotel" ? [2, 3, 4] : [1, 2, 3];

      for (let vi = 0; vi < floorCounts.length; vi++) {
        const floors = floorCounts[vi]!;
        const key = `building_${type}_${vi}`;
        const bh = 20 + floors * 10;
        const width = vi === 2 ? 0.85 : vi === 1 ? 0.75 : 0.65;

        g.clear();
        this.drawBuilding(g, bh, width, palette, floors, type === "hotel" && floors >= 5);
        g.generateTexture(key, TILE_WIDTH, 44 + bh);
      }

      // Also keep backward compat key
      g.clear();
      const bh = 20 + 3 * 10;
      this.drawBuilding(g, bh, 0.75, palette, 3, false);
      g.generateTexture(`building_${type}`, TILE_WIDTH, 44 + bh);
    }

    // Infrastructure fallback
    g.clear();
    this.drawBuilding(g, 40, 0.8, {
      roof: 0xb09070, wallLight: 0x907050, wallDark: 0x806040,
      windowColor: 0xffffff, windowAlpha: 0.15,
    }, 3, false);
    g.fillStyle(0x4a9eff, 1);
    g.fillRect(62, 0, 3, 14);
    g.fillStyle(0xef4444, 1);
    g.fillRect(65, 2, 10, 6);
    g.generateTexture("building_infrastructure", TILE_WIDTH, 84);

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
        g.fillRect(22, ay, 44, config.accentHeight);
        // Right face accent stripe
        g.fillRect(TILE_HALF_W, ay, 44, config.accentHeight);
      }

      g.generateTexture(key, TILE_WIDTH, 44 + bh);
    }

    g.destroy();
  }

  // --- Scaffold (under construction) ---

  private generateScaffoldTexture(): void {
    const g = this.add.graphics().setVisible(false);
    const bh = 40;

    // Wireframe box
    const cx = TILE_HALF_W; // 66
    const rightX = cx + 44;
    const leftX = cx - 44;
    g.lineStyle(2, 0xd4a843, 0.7);
    // Top face outline
    g.beginPath();
    g.moveTo(cx, 0); g.lineTo(rightX, 22); g.lineTo(cx, 44); g.lineTo(leftX, 22);
    g.closePath(); g.strokePath();
    // Vertical edges
    g.beginPath();
    g.moveTo(leftX, 22); g.lineTo(leftX, 22 + bh);
    g.moveTo(cx, 44); g.lineTo(cx, 44 + bh);
    g.moveTo(rightX, 22); g.lineTo(rightX, 22 + bh);
    g.strokePath();
    // Bottom face
    g.beginPath();
    g.moveTo(leftX, 22 + bh); g.lineTo(cx, 44 + bh); g.lineTo(rightX, 22 + bh);
    g.strokePath();
    // Cross-bracing diagonals
    g.lineStyle(1, 0xf59e0b, 0.5);
    g.beginPath();
    g.moveTo(leftX, 22); g.lineTo(cx, 44 + bh);
    g.moveTo(cx, 44); g.lineTo(leftX, 22 + bh);
    g.moveTo(cx, 44); g.lineTo(rightX, 22 + bh);
    g.moveTo(rightX, 22); g.lineTo(cx, 44 + bh);
    g.strokePath();

    g.generateTexture("building_scaffold", TILE_WIDTH, 44 + bh);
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
      g.moveTo(TILE_HALF_W, 0); g.lineTo(TILE_WIDTH, TILE_HALF_H); g.lineTo(TILE_HALF_W, TILE_HEIGHT); g.lineTo(0, TILE_HALF_H);
      g.closePath(); g.fillPath();
      g.lineStyle(2, color, 0.8);
      g.beginPath();
      g.moveTo(TILE_HALF_W, 0); g.lineTo(TILE_WIDTH, TILE_HALF_H); g.lineTo(TILE_HALF_W, TILE_HEIGHT); g.lineTo(0, TILE_HALF_H);
      g.closePath(); g.strokePath();
      g.generateTexture(`overlay_${key}`, TILE_WIDTH, TILE_HEIGHT);
    }

    g.destroy();
  }

  // --- Vehicle textures ---

  private generateVehicleTextures(): void {
    const g = this.add.graphics().setVisible(false);
    const colors = [0xe04040, 0x4080e0, 0xf0c020, 0x40c060, 0xe0e0e0, 0xf08030];

    for (let i = 0; i < colors.length; i++) {
      g.clear();
      // Car body (isometric diamond shape, small)
      g.fillStyle(colors[i]!, 1);
      g.beginPath();
      g.moveTo(10, 0); g.lineTo(20, 5); g.lineTo(10, 10); g.lineTo(0, 5);
      g.closePath(); g.fillPath();
      // Roof/cabin (darker)
      g.fillStyle(0x000000, 0.2);
      g.beginPath();
      g.moveTo(10, 2); g.lineTo(16, 5); g.lineTo(10, 8); g.lineTo(4, 5);
      g.closePath(); g.fillPath();
      // Windshield highlight
      g.fillStyle(0xffffff, 0.4);
      g.fillRect(8, 3, 4, 2);
      g.generateTexture(`vehicle_${i}`, 20, 10);
    }

    g.destroy();
  }

  // --- Pedestrian textures ---

  private generatePedestrianTextures(): void {
    const g = this.add.graphics().setVisible(false);
    const colors = [0xe04050, 0x4080e0, 0xf0c020, 0x40c060, 0xf08030, 0xd060c0, 0x30b0b0, 0xe08070];

    for (let i = 0; i < colors.length; i++) {
      g.clear();
      // Simple person: head circle + body rectangle
      g.fillStyle(colors[i]!, 1);
      g.fillCircle(4, 2, 2);       // head
      g.fillRect(2, 4, 4, 5);      // body
      g.fillStyle(0xf0c8a0, 1);     // skin
      g.fillCircle(4, 1, 1.5);     // face
      g.generateTexture(`pedestrian_${i}`, 8, 10);
    }

    g.destroy();
  }

  // --- Procedural detail textures (trees, benches, palms) ---

  private generateDetailTextures(): void {
    const g = this.add.graphics().setVisible(false);

    // Tropical palm tree (friendly, colorful)
    g.clear();
    // Trunk
    g.fillStyle(0x8B6914, 1);
    g.fillRect(14, 18, 4, 20);
    // Canopy — overlapping circles for lush look
    g.fillStyle(0x2eaa40, 1);
    g.fillCircle(16, 14, 10);
    g.fillStyle(0x3cc050, 0.9);
    g.fillCircle(10, 10, 7);
    g.fillCircle(22, 10, 7);
    g.fillStyle(0x4ad060, 0.7);
    g.fillCircle(16, 6, 6);
    g.generateTexture("detail_tree", 32, 38);

    // Street light
    g.clear();
    g.fillStyle(0x808080, 1);
    g.fillRect(15, 8, 2, 28);
    g.fillStyle(0xf0e060, 0.9);
    g.fillCircle(16, 6, 4);
    g.fillStyle(0xffff90, 0.5);
    g.fillCircle(16, 6, 6);
    g.generateTexture("detail_streetLight", 32, 38);

    // Bench
    g.clear();
    g.fillStyle(0x8B6914, 1);
    g.fillRect(4, 18, 24, 3);
    g.fillRect(6, 16, 2, 6);
    g.fillRect(24, 16, 2, 6);
    g.fillStyle(0xa07830, 1);
    g.fillRect(4, 14, 24, 3);
    g.generateTexture("detail_bench", 32, 24);

    g.destroy();
  }

  // --- Drawing helpers ---

  private drawDiamond(g: Phaser.GameObjects.Graphics, fill: number, alpha: number, stroke: number, lineWidth: number): void {
    g.fillStyle(fill, alpha);
    g.beginPath();
    g.moveTo(TILE_HALF_W, 0); g.lineTo(TILE_WIDTH, TILE_HALF_H); g.lineTo(TILE_HALF_W, TILE_HEIGHT); g.lineTo(0, TILE_HALF_H);
    g.closePath(); g.fillPath();
    g.lineStyle(lineWidth, stroke, 0.4);
    g.beginPath();
    g.moveTo(TILE_HALF_W, 0); g.lineTo(TILE_WIDTH, TILE_HALF_H); g.lineTo(TILE_HALF_W, TILE_HEIGHT); g.lineTo(0, TILE_HALF_H);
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
    const cx = TILE_HALF_W; // 66
    const hw = Math.round(44 * widthFactor);
    const left = cx - hw;
    const right = cx + hw;
    const topY = 22 - Math.round(hw * 0.5);
    const midY = 44;

    // Top face (roof)
    g.fillStyle(palette.roof, 1);
    g.beginPath();
    g.moveTo(cx, topY); g.lineTo(right, 22); g.lineTo(cx, midY); g.lineTo(left, 22);
    g.closePath(); g.fillPath();

    // Pool on roof for large hotels
    if (hasPool) {
      g.fillStyle(0x40a0d0, 0.7);
      g.fillRect(cx - 14, topY + 8, 28, 10);
    }

    // Right face (darker)
    g.fillStyle(palette.wallDark, 1);
    g.beginPath();
    g.moveTo(cx, midY); g.lineTo(right, 22); g.lineTo(right, 22 + bh); g.lineTo(cx, midY + bh);
    g.closePath(); g.fillPath();

    // Left face (lighter)
    g.fillStyle(palette.wallLight, 1);
    g.beginPath();
    g.moveTo(cx, midY); g.lineTo(left, 22); g.lineTo(left, 22 + bh); g.lineTo(cx, midY + bh);
    g.closePath(); g.fillPath();

    // Windows
    const windowRows = Math.min(floors, Math.floor(bh / 12));
    g.fillStyle(palette.windowColor, palette.windowAlpha);

    for (let wy = 0; wy < windowRows; wy++) {
      const wyy = midY + 4 + wy * 12;
      // Left face windows
      const lStep = (right - cx) / 4;
      for (let wx = 0; wx < 3; wx++) {
        g.fillRect(left + 6 + wx * Math.round(lStep), wyy, 5, 4);
      }
      // Right face windows
      for (let wx = 0; wx < 3; wx++) {
        g.fillRect(cx + 2 + wx * Math.round(lStep), wyy, 5, 4);
      }
    }

    // Edge lines
    g.lineStyle(1, 0x000000, 0.12);
    g.beginPath();
    g.moveTo(cx, midY); g.lineTo(cx, midY + bh);
    g.moveTo(left, 22); g.lineTo(left, 22 + bh);
    g.moveTo(right, 22); g.lineTo(right, 22 + bh);
    g.strokePath();
  }
}
