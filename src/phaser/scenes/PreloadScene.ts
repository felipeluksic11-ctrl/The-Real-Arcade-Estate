import * as Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { createDataProvider } from "@data/DataProvider";

const TILE_COLORS: Record<string, [number, number]> = {
  residential:    [0x4a6741, 0x5a7a51],
  commercial:     [0x6b5c3e, 0x7b6c4e],
  mixed:          [0x5a6a7a, 0x6a7a8a],
  hotel:          [0x3a7a9a, 0x4a8aaa],
  road:           [0x444444, 0x555555],
  road_special:   [0xe0c060, 0xf0d070],
  beach:          [0xc2b280, 0xd4c590],
  water:          [0x1a6b8a, 0x2080a0],
  infrastructure: [0x8a5a3a, 0x9a6a4a],
  highlight:      [0x4a9eff, 0x4a9eff],
};

const BUILDING_COLORS: Record<string, [number, number, number]> = {
  residential:    [0x6a8a5a, 0x4a6a3a, 0x5a7a4a],
  commercial:     [0x8a7a5a, 0x6a5a3a, 0x7a6a4a],
  mixed:          [0x7a8a9a, 0x5a6a7a, 0x6a7a8a],
  hotel:          [0x5a9aba, 0x3a7a9a, 0x4a8aaa],
};

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload(): void {
    // Nothing to load from network — all assets are procedural
  }

  create(): void {
    const { width, height } = this.scale;

    // Show loading text
    const loadingText = this.add
      .text(width / 2, height / 2, "Generando mapa...", {
        fontFamily: '"Press Start 2P"',
        fontSize: "12px",
        color: "#4a9eff",
      })
      .setOrigin(0.5);

    // Generate all textures
    this.generateTileTextures();
    this.generateBuildingTextures();
    this.generateOverlayTextures();

    // Pre-build the data provider and store it
    const provider = createDataProvider("arcade");
    this.registry.set("dataProvider", provider);

    loadingText.destroy();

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
      g.moveTo(64, 0);
      g.lineTo(128, 32);
      g.lineTo(64, 64);
      g.lineTo(0, 32);
      g.closePath();
      g.fillPath();
      g.lineStyle(key === "highlight" ? 2 : 1, stroke, key === "highlight" ? 0.8 : 0.4);
      g.strokePath();
      g.generateTexture(`tile_${key}`, 128, 64);
    }

    // Backward-compatible ground tile
    g.clear();
    g.fillStyle(0x2d5a27, 1);
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
    g.closePath(); g.fillPath();
    g.lineStyle(1, 0x3a7a33, 0.5); g.strokePath();
    g.generateTexture("tile_ground", 128, 64);

    g.destroy();
  }

  private generateBuildingTextures(): void {
    const g = this.add.graphics();
    g.setVisible(false);

    for (const [key, [top, right, left]] of Object.entries(BUILDING_COLORS)) {
      g.clear();
      const bh = 48;

      // Top face
      g.fillStyle(top, 1);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(112, 24); g.lineTo(64, 48); g.lineTo(16, 24);
      g.closePath(); g.fillPath();

      // Right face
      g.fillStyle(right, 1);
      g.beginPath();
      g.moveTo(64, 48); g.lineTo(112, 24); g.lineTo(112, 24 + bh); g.lineTo(64, 48 + bh);
      g.closePath(); g.fillPath();

      // Left face
      g.fillStyle(left, 1);
      g.beginPath();
      g.moveTo(64, 48); g.lineTo(16, 24); g.lineTo(16, 24 + bh); g.lineTo(64, 48 + bh);
      g.closePath(); g.fillPath();

      g.generateTexture(`building_${key}`, 128, 48 + bh);
    }

    // Infrastructure (ferry terminal)
    g.clear();
    g.fillStyle(0x9a7a5a, 1);
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(112, 24); g.lineTo(64, 48); g.lineTo(16, 24);
    g.closePath(); g.fillPath();
    g.fillStyle(0x7a5a3a, 1);
    g.beginPath();
    g.moveTo(64, 48); g.lineTo(112, 24); g.lineTo(112, 64); g.lineTo(64, 88);
    g.closePath(); g.fillPath();
    g.fillStyle(0x8a6a4a, 1);
    g.beginPath();
    g.moveTo(64, 48); g.lineTo(16, 24); g.lineTo(16, 64); g.lineTo(64, 88);
    g.closePath(); g.fillPath();
    g.fillStyle(0xe0c060, 1);
    g.fillRect(60, 0, 8, 16);
    g.generateTexture("building_infrastructure", 128, 96);

    g.destroy();
  }

  /**
   * Generate diamond border overlays for property states.
   * These are drawn as outlines only (no fill or very low alpha fill)
   * so the base tile is visible underneath.
   */
  private generateOverlayTextures(): void {
    const g = this.add.graphics();
    g.setVisible(false);

    const overlays: Record<string, { color: number; fillAlpha: number }> = {
      owned:         { color: 0x4a9eff, fillAlpha: 0.15 },  // Blue — your property
      construction:  { color: 0xf59e0b, fillAlpha: 0.15 },  // Yellow — under construction
      rented:        { color: 0x22c55e, fillAlpha: 0.15 },  // Green — generating income
      for_sale:      { color: 0xffffff, fillAlpha: 0.10 },  // White — available to buy
      completed:     { color: 0x22c55e, fillAlpha: 0.10 },  // Green light — completed building
    };

    for (const [key, { color, fillAlpha }] of Object.entries(overlays)) {
      g.clear();
      // Subtle fill
      g.fillStyle(color, fillAlpha);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
      g.closePath();
      g.fillPath();
      // Strong border
      g.lineStyle(2, color, 0.9);
      g.beginPath();
      g.moveTo(64, 0); g.lineTo(128, 32); g.lineTo(64, 64); g.lineTo(0, 32);
      g.closePath();
      g.strokePath();
      g.generateTexture(`overlay_${key}`, 128, 64);
    }

    g.destroy();
  }
}
