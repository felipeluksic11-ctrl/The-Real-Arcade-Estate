import * as Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import { TILE_HALF_W, TILE_HALF_H } from "@config/constants";
import type { IDataProvider, TileInfo } from "@data/DataProvider";
import { findPoiAtTile, LANDMARK_POIS } from "@data/PoiMapper";
import { getGroundFrame } from "@phaser/assets/TileMapper";

const ZOOM_STREET = 1.6;
const ZOOM_OVERVIEW = 0.7;

// Tropical pastel tints for building variety
const BUILDING_TINTS = [
  0xffccaa, // coral peach
  0xaae8cc, // mint green
  0xffaabb, // pink
  0xaaccff, // sky blue
  0xffeebb, // sunny yellow
  0xddaaff, // lavender
  0xffddaa, // warm sand
  0xbbf0cc, // fresh green
  0xffbbcc, // rose
  0xaaddee, // aqua
];

export class GameScene extends Phaser.Scene {
  private mapCols = 19;
  private mapRows = 11;
  private tileMap: TileInfo[][] = [];
  private highlightTile: Phaser.GameObjects.Image | null = null;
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
      this.spawnVehicles();
      this.spawnPedestrians();
      this.setupCamera();
      this.setupInput();
      this.setupEventListeners();
      this.refreshOverlays();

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

        // Try Kenney atlas frame, fall back to procedural texture
        const kenney = getGroundFrame(tileInfo.tileType, col, row);
        let tile: Phaser.GameObjects.Image;
        if (kenney && this.textures.exists(kenney.atlas)) {
          tile = this.add.image(x, y, kenney.atlas, kenney.frame);
          // Kenney tiles include depth below the diamond
          const frameHeight = tile.height;
          tile.setOrigin(0.5, TILE_HALF_H / frameHeight);
        } else {
          const textureKey = `tile_${tileInfo.tileType}`;
          if (!this.textures.exists(textureKey)) {
            // Ultimate fallback to a generic ground tile
            const fallbackKey = this.textures.exists("tile_ground") ? "tile_ground" : null;
            if (!fallbackKey) continue;
            tile = this.add.image(x, y, fallbackKey).setOrigin(0.5, 0.5);
          } else {
            tile = this.add.image(x, y, textureKey).setOrigin(0.5, 0.5);
          }
        }

        tile.setDepth(row + col);
        tile.setData("col", col);
        tile.setData("row", row);
        tile.setData("tileInfo", tileInfo);

        // Water animation — gentle wave shimmer
        if (tileInfo.tileType === "water") {
          this.tweens.add({
            targets: tile,
            alpha: { from: 0.80, to: 1.0 },
            duration: 2000 + ((col * 7 + row * 13) % 5) * 300,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
            delay: ((col + row) % 4) * 500,
          });
        }

        // Building sprite on developed tiles
        if (tileInfo.isDeveloped || tileInfo.isSpecialTile) {
          const buildingKey = tileInfo.isSpecialTile
            ? "building_infrastructure"
            : this.getBuildingTextureKey(tileInfo, col, row);
          if (this.textures.exists(buildingKey)) {
            const building = this.add
              .image(x, y - 16, buildingKey)
              .setOrigin(0.5, 0.75)
              .setDepth(row + col + 0.5);
            // Tropical color tint per building
            if (!tileInfo.isSpecialTile) {
              const tintIdx = (col * 7 + row * 13) % BUILDING_TINTS.length;
              building.setTint(BUILDING_TINTS[tintIdx]!);
            }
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

        // Detail sprites: trees on undeveloped buildable tiles
        if (tileInfo.buildable && !tileInfo.isDeveloped && !tileInfo.isSpecialTile) {
          const seed = (col * 31 + row * 17) % 100;
          if (seed < 40) {
            this.addDetailSprite(x, y, "tree", row, col);
          }
        }

        // Street lights along roads
        if (tileInfo.tileType === "road_ew" || tileInfo.tileType === "road_ns") {
          const roadSeed = (col * 11 + row * 23) % 100;
          if (roadSeed < 30) {
            this.addDetailSprite(x, y, "streetLight", row, col);
          }
        }

        // Benches along 5ta Avenida
        if (tileInfo.tileType === "road_special") {
          const benchSeed = (col * 13 + row * 7) % 100;
          if (benchSeed < 40) {
            this.addDetailSprite(x, y, "bench", row, col);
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
   * Place a small detail sprite on a tile.
   */
  private addDetailSprite(x: number, y: number, type: string, row: number, col: number): void {
    const textureKey = `detail_${type}`;
    if (!this.textures.exists(textureKey)) return;

    const sprite = this.add
      .image(x, y - 12, textureKey)
      .setOrigin(0.5, 0.9)
      .setDepth(row + col + 0.3);

    // Gentle sway animation for trees
    if (type === "tree") {
      this.tweens.add({
        targets: sprite,
        angle: { from: -1.5, to: 1.5 },
        duration: 3000 + ((col + row) % 3) * 500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
        delay: ((col * row) % 5) * 400,
      });
    }
  }

  /**
   * Refresh all tile overlays based on current property states.
   */
  private refreshOverlays(): void {
    const state = useGameStore.getState();
    const playerId = state.player?.id ?? "";
    const properties = state.properties;

    for (const sprite of this.overlays.values()) {
      sprite.destroy();
    }
    this.overlays.clear();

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
   * Returns the texture key for a building at this tile.
   */
  private getBuildingTextureKey(tileInfo: TileInfo, col: number, row: number): string {
    const poi = findPoiAtTile(col, row);
    if (poi && LANDMARK_POIS.has(poi.name)) {
      const key = `landmark_${poi.name.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase()}`;
      if (this.textures.exists(key)) return key;
    }

    const properties = useGameStore.getState().properties;
    const prop = tileInfo.parcelId ? properties[tileInfo.parcelId] : null;
    let type = "residential";
    if (prop && prop.type !== "land") type = prop.type;
    else if (tileInfo.tileType === "hotel") type = "hotel";
    else if (tileInfo.tileType === "commercial") type = "commercial";
    else if (tileInfo.tileType === "mixed") type = "mixed";

    let variant = 1;
    if (prop && prop.floors > 0) {
      if (prop.floors <= 2) variant = 0;
      else if (prop.floors <= 4) variant = 1;
      else variant = 2;
    } else {
      variant = (col * 7 + row * 13) % 3;
    }

    const key = `building_${type}_${variant}`;
    if (this.textures.exists(key)) return key;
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
    // Center on the middle of the compact map (roughly 5ta Avenida area)
    const centerCol = Math.floor(this.mapCols / 2);
    const centerRow = Math.floor(this.mapRows / 2);
    const startTile = this.tileToScreen(centerCol, centerRow);
    cam.centerOn(startTile.x, startTile.y);
    cam.setZoom(ZOOM_STREET);

    const worldWidth = (this.mapCols + this.mapRows) * TILE_HALF_W;
    const worldHeight = (this.mapCols + this.mapRows) * TILE_HALF_H;
    cam.setBounds(
      -worldWidth / 2 - 200,
      -200,
      worldWidth + 400,
      worldHeight + 400,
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
          const newZoom = Math.max(0.4, Math.min(3.0, cam.zoom - deltaY * 0.002));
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

  // --- Living city: vehicles & pedestrians ---

  private spawnVehicles(): void {
    // Spawn vehicles on road tiles, animating them along their direction
    for (let row = 0; row < this.mapRows; row++) {
      for (let col = 0; col < this.mapCols; col++) {
        const tile = this.tileMap[row]?.[col];
        if (!tile) continue;

        const isRoadEW = tile.tileType === "road_ew";
        const isRoadNS = tile.tileType === "road_ns";
        if (!isRoadEW && !isRoadNS) continue;

        // Only spawn on ~15% of road tiles
        const seed = (col * 23 + row * 41) % 100;
        if (seed > 15) continue;

        const vehicleIdx = (col + row) % 6;
        const { x, y } = this.tileToScreen(col, row);

        const vehicle = this.add
          .image(x, y - 4, `vehicle_${vehicleIdx}`)
          .setOrigin(0.5, 0.5)
          .setDepth(row + col + 0.6);

        // Animate vehicle along road direction
        const travelDist = TILE_HALF_W * 3;
        const duration = 3000 + (seed % 5) * 800;

        if (isRoadEW) {
          // Move along the row direction (col increases)
          this.tweens.add({
            targets: vehicle,
            x: { from: x - travelDist, to: x + travelDist },
            y: { from: y - travelDist * (TILE_HALF_H / TILE_HALF_W), to: y + travelDist * (TILE_HALF_H / TILE_HALF_W) },
            duration,
            repeat: -1,
            ease: "Linear",
          });
        } else {
          // Move along the column direction (row increases)
          this.tweens.add({
            targets: vehicle,
            x: { from: x + travelDist, to: x - travelDist },
            y: { from: y - travelDist * (TILE_HALF_H / TILE_HALF_W), to: y + travelDist * (TILE_HALF_H / TILE_HALF_W) },
            duration,
            repeat: -1,
            ease: "Linear",
          });
        }
      }
    }
  }

  private spawnPedestrians(): void {
    // Spawn walking people on 5ta Avenida
    for (let row = 0; row < this.mapRows; row++) {
      for (let col = 0; col < this.mapCols; col++) {
        const tile = this.tileMap[row]?.[col];
        if (!tile || tile.tileType !== "road_special") continue;

        // Spawn 1-2 people per 5ta tile
        const count = ((col + row) % 2) + 1;
        for (let i = 0; i < count; i++) {
          const pedIdx = (col * 3 + row * 7 + i) % 8;
          const { x, y } = this.tileToScreen(col, row);
          const offsetX = (i - 0.5) * 8;

          const person = this.add
            .image(x + offsetX, y - 6, `pedestrian_${pedIdx}`)
            .setOrigin(0.5, 1.0)
            .setDepth(row + col + 0.7);

          // Walk up and down along 5ta
          const walkDist = TILE_HALF_H * 2;
          const duration = 4000 + ((col + row + i) % 4) * 1000;
          this.tweens.add({
            targets: person,
            x: x + offsetX + walkDist * (TILE_HALF_W / TILE_HALF_H) * (i % 2 === 0 ? -1 : 1) * 0.3,
            y: y - 6 + walkDist * (i % 2 === 0 ? 1 : -1) * 0.3,
            duration,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
            delay: ((row + i) % 3) * 800,
          });
        }
      }
    }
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

    // Market cycle atmosphere — tint the camera based on phase
    eventBus.on("TURN_START", () => {
      this.updateMarketAtmosphere();
    });

    // Camera cinematic on market events
    eventBus.on("MARKET_EVENT", ({ eventId }) => {
      // Brief zoom pulse on market events
      if (!eventId.startsWith("cycle-")) {
        const cam = this.cameras.main;
        const currentZoom = cam.zoom;
        this.tweens.add({
          targets: cam,
          zoom: currentZoom * 0.95,
          duration: 300,
          yoyo: true,
          ease: "Sine.InOut",
        });
      }
    });

    // Camera pan to completed construction
    eventBus.on("TURN_SUMMARY", ({ constructionCompleted }) => {
      if (constructionCompleted.length > 0) {
        // Find the first completed property and pan to it
        const store = useGameStore.getState();
        for (const name of constructionCompleted) {
          const prop = Object.values(store.properties).find((p) => p.name === name);
          if (prop) {
            const parts = prop.parcelId.split("-");
            const row = parseInt(parts[1] ?? "0", 10);
            const col = parseInt(parts[2] ?? "0", 10);
            const { x, y } = this.tileToScreen(col, row);
            this.cameras.main.pan(x, y, 800, "Sine.InOut");
            break;
          }
        }
      }
    });
  }

  /**
   * Apply a visual tint to the scene based on the current market cycle.
   * Recovery = warm orange tint, Boom = vibrant, Peak = golden, Bust = cold blue.
   */
  private updateMarketAtmosphere(): void {
    const { cyclePhase } = useGameStore.getState().market;
    const cam = this.cameras.main;

    // Phaser camera tint via post-pipeline or simple alpha overlay
    // Using camera background color shift as a subtle effect
    const tints: Record<string, number> = {
      recovery: 0xfff5ee, // warm
      boom:     0xf0fff0, // vibrant green tint
      peak:     0xfffff0, // golden
      bust:     0xf0f0ff, // cold blue
    };

    // Apply subtle atmosphere via background color shift
    void tints; // Reserved for future per-tile tinting
    try {
      cam.setBackgroundColor(cyclePhase === "bust" ? 0x080c18 : 0x0a0e1a);
    } catch {
      // Ignore if method not available in this Phaser version
    }
  }
}
