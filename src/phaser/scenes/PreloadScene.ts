import Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload(): void {
    const { width, height } = this.scale;

    // Progress bar
    const barBg = this.add.rectangle(width / 2, height / 2, 400, 20, 0x2a3040);
    const bar = this.add.rectangle(
      width / 2 - 198,
      height / 2,
      4,
      16,
      0x4a9eff,
    );
    barBg.setOrigin(0.5);
    bar.setOrigin(0, 0.5);

    this.load.on("progress", (value: number) => {
      bar.width = 396 * value;
    });

    this.load.setPath("assets/");

    // Generate placeholder tileset texture programmatically
    this.generatePlaceholderAssets();
  }

  create(): void {
    useGameStore.getState().setPhase("main_menu");
    this.scene.start("GameScene");
  }

  private generatePlaceholderAssets(): void {
    // Create a simple colored tile texture for the isometric grid
    const tileGraphics = this.add.graphics();
    tileGraphics.setVisible(false);

    // Ground tile (green diamond)
    tileGraphics.clear();
    tileGraphics.fillStyle(0x2d5a27, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 0);
    tileGraphics.lineTo(128, 32);
    tileGraphics.lineTo(64, 64);
    tileGraphics.lineTo(0, 32);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    tileGraphics.lineStyle(1, 0x3a7a33, 0.5);
    tileGraphics.strokePath();
    tileGraphics.generateTexture("tile_ground", 128, 64);

    // Road tile (gray diamond)
    tileGraphics.clear();
    tileGraphics.fillStyle(0x555555, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 0);
    tileGraphics.lineTo(128, 32);
    tileGraphics.lineTo(64, 64);
    tileGraphics.lineTo(0, 32);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    tileGraphics.lineStyle(1, 0x666666, 0.5);
    tileGraphics.strokePath();
    tileGraphics.generateTexture("tile_road", 128, 64);

    // Beach tile (sand diamond)
    tileGraphics.clear();
    tileGraphics.fillStyle(0xc2b280, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 0);
    tileGraphics.lineTo(128, 32);
    tileGraphics.lineTo(64, 64);
    tileGraphics.lineTo(0, 32);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    tileGraphics.lineStyle(1, 0xd4c590, 0.5);
    tileGraphics.strokePath();
    tileGraphics.generateTexture("tile_beach", 128, 64);

    // Water tile (blue diamond)
    tileGraphics.clear();
    tileGraphics.fillStyle(0x1a6b8a, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 0);
    tileGraphics.lineTo(128, 32);
    tileGraphics.lineTo(64, 64);
    tileGraphics.lineTo(0, 32);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    tileGraphics.lineStyle(1, 0x2080a0, 0.5);
    tileGraphics.strokePath();
    tileGraphics.generateTexture("tile_water", 128, 64);

    // Vacant lot marker (highlight diamond)
    tileGraphics.clear();
    tileGraphics.fillStyle(0x4a9eff, 0.3);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 0);
    tileGraphics.lineTo(128, 32);
    tileGraphics.lineTo(64, 64);
    tileGraphics.lineTo(0, 32);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    tileGraphics.lineStyle(2, 0x4a9eff, 0.8);
    tileGraphics.strokePath();
    tileGraphics.generateTexture("tile_highlight", 128, 64);

    // Building placeholder (simple isometric box)
    tileGraphics.clear();
    // Top face
    tileGraphics.fillStyle(0x8b6914, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 0);
    tileGraphics.lineTo(112, 24);
    tileGraphics.lineTo(64, 48);
    tileGraphics.lineTo(16, 24);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    // Right face
    tileGraphics.fillStyle(0x6b5010, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 48);
    tileGraphics.lineTo(112, 24);
    tileGraphics.lineTo(112, 72);
    tileGraphics.lineTo(64, 96);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    // Left face
    tileGraphics.fillStyle(0x7a5c12, 1);
    tileGraphics.beginPath();
    tileGraphics.moveTo(64, 48);
    tileGraphics.lineTo(16, 24);
    tileGraphics.lineTo(16, 72);
    tileGraphics.lineTo(64, 96);
    tileGraphics.closePath();
    tileGraphics.fillPath();
    tileGraphics.generateTexture("building_placeholder", 128, 96);

    tileGraphics.destroy();
  }
}
