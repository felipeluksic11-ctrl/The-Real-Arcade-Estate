import * as Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import { TILE_HALF_W, TILE_HALF_H } from "@config/constants";
import type { IDataProvider, TileInfo } from "@data/DataProvider";
import { findPoiAtTile, LANDMARK_POIS } from "@data/PoiMapper";

const ZOOM_STREET = 1.4;
const ZOOM_OVERVIEW = 0.5;

export class GameScene extends Phaser.Scene {
  private mapCols = 40;
  private mapRows = 32;
  private tileMap: TileInfo[][] = [];
  private highlightTile: Phaser.GameObjects.Image | null = null;
  /** Overlay sprites keyed by "row-col" */
  private overlays = new Map<string, Phaser.GameObjects.Image>();
  private isDragging = false;
  private dragStart = { x: 0, y: 0 };
  private cameraStart = { x: 0, y: 0 };
  private isOverview = false;
  private unsubscribeStore: (() => void) | null = null;

  constructor() {
    super({ key: "GameScene" });
  }

  create(): void {
    try {
      const provider = this.registry.get("dataProvider") as IDataProvider;
      const scenarioConfig = provider.getScenario();
      this.mapCols = scenarioConfig.mapCols;
      this.mapRows = scenarioConfig.mapRows;
      this.tileMap = provider.getTileMap();

      this.renderIsometricMap();
      this.setupCamera();
      this.setupInput();
      this.setupEventListeners();
      this.refreshOverlays();

      // Subscribe to store changes to update overlays
      this.unsubscribeStore = useGameStore.subscribe(() => {
        this.refreshOverlays();
      });
    } catch (err) {
      console.error("[GameScene] create error:", err);
    }
  }

  shutdown(): void {
    this.unsubscribeStore?.();
  }

  // --- Rendering ---

  private renderIsometricMap(): void {
    for (let row = 0; row < this.mapRows; row++) {
      for (let col = 0; col < this.mapCols; col++) {
        const tileInfo = this.tileMap[row]?.[col];
        if (!tileInfo) continue;

        const { x, y } = this.tileToScreen(col, row);
        const textureKey = `tile_${tileInfo.tileType}`;
        if (!this.textures.exists(textureKey)) continue;

        const tile = this.add.image(x, y, textureKey).setOrigin(0.5, 0.5);
        tile.setDepth(row + col);
        tile.setData("col", col);
        tile.setData("row", row);
        tile.setData("tileInfo", tileInfo);

        // Building sprite on developed tiles
        if (tileInfo.isDeveloped || tileInfo.isSpecialTile) {
          const buildingKey = tileInfo.isSpecialTile
            ? "building_infrastructure"
            : this.getBuildingTextureKey(tileInfo, col, row);
          if (this.textures.exists(buildingKey)) {
            this.add
              .image(x, y - 16, buildingKey)
              .setOrigin(0.5, 0.75)
              .setDepth(row + col + 0.5);
          }
        }

        // Scaffold for properties under construction
        if (tileInfo.parcelId) {
          const prop = useGameStore.getState().properties[tileInfo.parcelId];
          if (prop?.status === "under_construction" && this.textures.exists("building_scaffold")) {
            this.add
              .image(x, y - 16, "building_scaffold")
              .setOrigin(0.5, 0.75)
              .setDepth(row + col + 0.5)
              .setAlpha(0.8);
          }
        }
      }
    }

    // Selection highlight
    if (this.textures.exists("tile_highlight")) {
      this.highlightTile = this.add
        .image(0, 0, "tile_highlight")
        .setOrigin(0.5, 0.5)
        .setVisible(false)
        .setDepth(10000);
    }
  }

  /**
   * Refresh all tile overlays based on current property states.
   * Called on store change — keeps map in sync with game state.
   */
  private refreshOverlays(): void {
    const state = useGameStore.getState();
    const playerId = state.player?.id ?? "";
    const properties = state.properties;

    // Clear existing overlays
    for (const sprite of this.overlays.values()) {
      sprite.destroy();
    }
    this.overlays.clear();

    // Create overlays for properties with notable states
    for (const [parcelId, prop] of Object.entries(properties)) {
      let overlayKey: string | null = null;

      if (prop.ownerId === playerId && prop.status === "under_construction") {
        overlayKey = "overlay_construction";
      } else if (prop.ownerId === playerId && (prop.status === "rented" || prop.monthlyRentalIncome > 0)) {
        overlayKey = "overlay_rented";
      } else if (prop.ownerId === playerId) {
        overlayKey = "overlay_owned";
      }

      if (!overlayKey || !this.textures.exists(overlayKey)) continue;

      // Parse parcel coordinates
      const parts = parcelId.split("-");
      const row = parseInt(parts[1] ?? "0", 10);
      const col = parseInt(parts[2] ?? "0", 10);
      const { x, y } = this.tileToScreen(col, row);

      const overlay = this.add
        .image(x, y, overlayKey)
        .setOrigin(0.5, 0.5)
        .setDepth(row + col + 0.8);

      this.overlays.set(parcelId, overlay);
    }
  }

  /**
   * Returns the full texture key for a building at this tile.
   * Checks: landmark POI → parametric variant → fallback generic.
   */
  private getBuildingTextureKey(tileInfo: TileInfo, col: number, row: number): string {
    // Check for landmark POI
    const poi = findPoiAtTile(col, row);
    if (poi && LANDMARK_POIS.has(poi.name)) {
      const key = `landmark_${poi.name.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase()}`;
      if (this.textures.exists(key)) return key;
    }

    // Determine type from property or tile
    const properties = useGameStore.getState().properties;
    const prop = tileInfo.parcelId ? properties[tileInfo.parcelId] : null;
    let type = "residential";
    if (prop && prop.type !== "land") type = prop.type;
    else if (tileInfo.tileType === "hotel") type = "hotel";
    else if (tileInfo.tileType === "commercial") type = "commercial";
    else if (tileInfo.tileType === "mixed") type = "mixed";

    // Select variant based on property floors or seeded random
    let variant = 1; // medium default
    if (prop && prop.floors > 0) {
      if (prop.floors <= 2) variant = 0;
      else if (prop.floors <= 4) variant = 1;
      else variant = 2;
    } else {
      // Use tile position as seed for consistent variety
      variant = (col * 7 + row * 13) % 3;
    }

    const key = `building_${type}_${variant}`;
    if (this.textures.exists(key)) return key;

    // Fallback
    return `building_${type}`;
  }

  // --- Coordinate conversion ---

  private tileToScreen(col: number, row: number): { x: number; y: number } {
    return {
      x: (col - row) * TILE_HALF_W,
      y: (col + row) * TILE_HALF_H,
    };
  }

  private screenToTile(screenX: number, screenY: number): { col: number; row: number } | null {
    try {
      const worldPoint = this.cameras.main.getWorldPoint(screenX, screenY);

      // Offset by half-tile to center the hit detection on the diamond
      const wx = worldPoint.x;
      const wy = worldPoint.y - TILE_HALF_H / 2;

      const col = Math.floor((wx / TILE_HALF_W + wy / TILE_HALF_H) / 2 + 0.5);
      const row = Math.floor((wy / TILE_HALF_H - wx / TILE_HALF_W) / 2 + 0.5);

      if (col >= 0 && col < this.mapCols && row >= 0 && row < this.mapRows) {
        return { col, row };
      }
    } catch (err) {
      console.error("[GameScene] screenToTile error:", err);
    }
    return null;
  }

  // --- Camera ---

  private setupCamera(): void {
    const cam = this.cameras.main;
    const startTile = this.tileToScreen(22, 12);
    cam.centerOn(startTile.x, startTile.y);
    cam.setZoom(ZOOM_STREET);

    const worldWidth = (this.mapCols + this.mapRows) * TILE_HALF_W;
    const worldHeight = (this.mapCols + this.mapRows) * TILE_HALF_H;
    cam.setBounds(
      -worldWidth / 2 - 400,
      -400,
      worldWidth + 800,
      worldHeight + 800,
    );
  }

  private toggleView(): void {
    this.isOverview = !this.isOverview;
    const targetZoom = this.isOverview ? ZOOM_OVERVIEW : ZOOM_STREET;
    this.cameras.main.setZoom(targetZoom);
    eventBus.emit("CAMERA_MOVED", {
      x: this.cameras.main.scrollX,
      y: this.cameras.main.scrollY,
      zoom: targetZoom,
    });
  }

  // --- Input ---

  private setupInput(): void {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.isDragging = false;
      this.dragStart = { x: pointer.x, y: pointer.y };
      this.cameraStart = {
        x: this.cameras.main.scrollX,
        y: this.cameras.main.scrollY,
      };
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      const dx = pointer.x - this.dragStart.x;
      const dy = pointer.y - this.dragStart.y;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        this.isDragging = true;
        this.cameras.main.scrollX = this.cameraStart.x - dx;
        this.cameras.main.scrollY = this.cameraStart.y - dy;
      }
    });

    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      try {
        if (this.isDragging) return;
        const tile = this.screenToTile(pointer.x, pointer.y);
        if (!tile) {
          this.deselectTile();
          return;
        }
        const tileInfo = this.tileMap[tile.row]?.[tile.col];
        if (tileInfo?.parcelId) {
          this.selectTile(tile.col, tile.row, tileInfo);
        } else {
          this.deselectTile();
        }
      } catch (err) {
        console.error("[GameScene] pointerup error:", err);
      }
    });

    this.input.on(
      "wheel",
      (
        _pointer: Phaser.Input.Pointer,
        _gameObjects: Phaser.GameObjects.GameObject[],
        _deltaX: number,
        deltaY: number,
      ) => {
        try {
          const cam = this.cameras.main;
          const newZoom = Math.max(0.3, Math.min(3.0, cam.zoom - deltaY * 0.002));
          cam.setZoom(newZoom);
        } catch (err) {
          console.error("[GameScene] wheel error:", err);
        }
      },
    );

    const cursors = this.input.keyboard?.createCursorKeys();
    if (cursors) {
      this.events.on("update", () => {
        const cam = this.cameras.main;
        const speed = 10 / cam.zoom;
        if (cursors.left?.isDown) cam.scrollX -= speed;
        if (cursors.right?.isDown) cam.scrollX += speed;
        if (cursors.up?.isDown) cam.scrollY -= speed;
        if (cursors.down?.isDown) cam.scrollY += speed;
      });
    }

    this.input.keyboard?.on("keydown-M", () => this.toggleView());
    eventBus.on("TOGGLE_MAP_VIEW", () => this.toggleView());
  }

  // --- Tile selection ---

  private selectTile(col: number, row: number, tileInfo: TileInfo): void {
    const { x, y } = this.tileToScreen(col, row);

    if (this.highlightTile) {
      this.highlightTile.setPosition(x, y).setVisible(true).setAlpha(0.4);
      // Pulse animation
      this.tweens.killTweensOf(this.highlightTile);
      this.tweens.add({
        targets: this.highlightTile,
        alpha: { from: 0.4, to: 0.15 },
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    this.cameras.main.centerOn(x, y);
    useGameStore.getState().selectProperty(tileInfo.parcelId);
    eventBus.emit("TILE_SELECTED", {
      parcelId: tileInfo.parcelId ?? "",
      screenX: x,
      screenY: y,
    });
  }

  private deselectTile(): void {
    if (this.highlightTile) {
      this.tweens.killTweensOf(this.highlightTile);
      this.highlightTile.setVisible(false);
    }
    useGameStore.getState().selectProperty(null);
    eventBus.emit("TILE_DESELECTED");
  }

  // --- Event listeners ---

  private setupEventListeners(): void {
    eventBus.on("CENTER_ON_PROPERTY", ({ propertyId }) => {
      try {
        const store = useGameStore.getState();
        const property = store.properties[propertyId];
        if (!property) return;
        const parts = property.parcelId.split("-");
        const row = parseInt(parts[1] ?? "0", 10);
        const col = parseInt(parts[2] ?? "0", 10);
        const { x, y } = this.tileToScreen(col, row);
        this.cameras.main.centerOn(x, y);
      } catch (err) {
        console.error("[GameScene] centerOnProperty error:", err);
      }
    });
  }
}
