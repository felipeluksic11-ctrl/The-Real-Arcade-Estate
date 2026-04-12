import Phaser from "phaser";
import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import {
  TILE_HALF_W,
  TILE_HALF_H,
} from "@config/constants";

interface TileData {
  col: number;
  row: number;
  type: "ground" | "road" | "beach" | "water";
  parcelId: string | null;
}

export class GameScene extends Phaser.Scene {
  private mapCols = 20;
  private mapRows = 20;
  private tiles: Phaser.GameObjects.Image[][] = [];
  private highlightTile: Phaser.GameObjects.Image | null = null;
  private tileData: TileData[][] = [];
  private isDragging = false;
  private dragStart = { x: 0, y: 0 };
  private cameraStart = { x: 0, y: 0 };

  constructor() {
    super({ key: "GameScene" });
  }

  create(): void {
    this.generateMapData();
    this.renderIsometricMap();
    this.setupCamera();
    this.setupInput();
    this.setupEventListeners();
  }

  private generateMapData(): void {
    this.tileData = [];

    for (let row = 0; row < this.mapRows; row++) {
      this.tileData[row] = [];
      for (let col = 0; col < this.mapCols; col++) {
        let type: TileData["type"] = "ground";
        let parcelId: string | null = null;

        // 5th Avenue runs vertically through the middle (col 9-10)
        if (col === 9 || col === 10) {
          type = "road";
        }
        // Cross streets every 4 rows
        else if (row % 4 === 0) {
          type = "road";
        }
        // Beach on the east side (col 17+)
        else if (col >= 17) {
          type = col >= 19 ? "water" : "beach";
        }
        // Buildable parcels
        else {
          parcelId = `parcel-${row}-${col}`;
        }

        this.tileData[row]![col] = { col, row, type, parcelId };
      }
    }
  }

  private renderIsometricMap(): void {
    this.tiles = [];

    for (let row = 0; row < this.mapRows; row++) {
      this.tiles[row] = [];
      for (let col = 0; col < this.mapCols; col++) {
        const { x, y } = this.tileToScreen(col, row);
        const data = this.tileData[row]![col]!;

        const textureKey = `tile_${data.type}`;
        const tile = this.add.image(x, y, textureKey).setOrigin(0.5, 0.5);

        tile.setInteractive(
          new Phaser.Geom.Polygon([
            { x: 0, y: -TILE_HALF_H },
            { x: TILE_HALF_W, y: 0 },
            { x: 0, y: TILE_HALF_H },
            { x: -TILE_HALF_W, y: 0 },
          ]),
          Phaser.Geom.Polygon.Contains,
        );

        tile.setData("col", col);
        tile.setData("row", row);
        tile.setData("tileData", data);

        this.tiles[row]![col] = tile;
      }
    }

    // Create highlight overlay
    this.highlightTile = this.add
      .image(0, 0, "tile_highlight")
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(100);
  }

  private tileToScreen(col: number, row: number): { x: number; y: number } {
    return {
      x: (col - row) * TILE_HALF_W,
      y: (col + row) * TILE_HALF_H,
    };
  }

  private screenToTile(
    screenX: number,
    screenY: number,
  ): { col: number; row: number } | null {
    const worldPoint = this.cameras.main.getWorldPoint(screenX, screenY);
    const col = Math.floor(
      (worldPoint.x / TILE_HALF_W + worldPoint.y / TILE_HALF_H) / 2,
    );
    const row = Math.floor(
      (worldPoint.y / TILE_HALF_H - worldPoint.x / TILE_HALF_W) / 2,
    );

    if (col >= 0 && col < this.mapCols && row >= 0 && row < this.mapRows) {
      return { col, row };
    }
    return null;
  }

  private setupCamera(): void {
    const cam = this.cameras.main;

    // Center on the middle of the map
    const centerTile = this.tileToScreen(
      Math.floor(this.mapCols / 2),
      Math.floor(this.mapRows / 2),
    );
    cam.centerOn(centerTile.x, centerTile.y);
    cam.setZoom(0.8);

    // Set bounds
    const worldWidth = (this.mapCols + this.mapRows) * TILE_HALF_W;
    const worldHeight = (this.mapCols + this.mapRows) * TILE_HALF_H;
    cam.setBounds(
      -worldWidth / 2 - 200,
      -200,
      worldWidth + 400,
      worldHeight + 400,
    );
  }

  private setupInput(): void {
    // Tile click detection
    this.input.on(
      "pointerdown",
      (pointer: Phaser.Input.Pointer) => {
        this.isDragging = false;
        this.dragStart = { x: pointer.x, y: pointer.y };
        this.cameraStart = {
          x: this.cameras.main.scrollX,
          y: this.cameras.main.scrollY,
        };
      },
    );

    this.input.on(
      "pointermove",
      (pointer: Phaser.Input.Pointer) => {
        if (!pointer.isDown) return;

        const dx = pointer.x - this.dragStart.x;
        const dy = pointer.y - this.dragStart.y;

        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          this.isDragging = true;
          this.cameras.main.scrollX = this.cameraStart.x - dx;
          this.cameras.main.scrollY = this.cameraStart.y - dy;
        }
      },
    );

    this.input.on(
      "pointerup",
      (pointer: Phaser.Input.Pointer) => {
        if (this.isDragging) return;

        const tile = this.screenToTile(pointer.x, pointer.y);
        if (!tile) {
          this.deselectTile();
          return;
        }

        const data = this.tileData[tile.row]?.[tile.col];
        if (data?.parcelId) {
          this.selectTile(tile.col, tile.row, data);
        } else {
          this.deselectTile();
        }
      },
    );

    // Mouse wheel zoom
    this.input.on(
      "wheel",
      (
        _pointer: Phaser.Input.Pointer,
        _gameObjects: Phaser.GameObjects.GameObject[],
        _deltaX: number,
        deltaY: number,
      ) => {
        const cam = this.cameras.main;
        const newZoom = Phaser.Math.Clamp(
          cam.zoom - deltaY * 0.001,
          0.4,
          2.0,
        );
        cam.setZoom(newZoom);
      },
    );

    // Keyboard camera movement
    const cursors = this.input.keyboard?.createCursorKeys();
    if (cursors) {
      this.events.on("update", () => {
        const speed = 8;
        if (cursors.left?.isDown) this.cameras.main.scrollX -= speed;
        if (cursors.right?.isDown) this.cameras.main.scrollX += speed;
        if (cursors.up?.isDown) this.cameras.main.scrollY -= speed;
        if (cursors.down?.isDown) this.cameras.main.scrollY += speed;
      });
    }
  }

  private selectTile(col: number, row: number, data: TileData): void {
    const { x, y } = this.tileToScreen(col, row);

    if (this.highlightTile) {
      this.highlightTile.setPosition(x, y).setVisible(true);
    }

    useGameStore.getState().selectProperty(data.parcelId);

    eventBus.emit("TILE_SELECTED", {
      parcelId: data.parcelId ?? "",
      screenX: x,
      screenY: y,
    });
  }

  private deselectTile(): void {
    if (this.highlightTile) {
      this.highlightTile.setVisible(false);
    }
    useGameStore.getState().selectProperty(null);
    eventBus.emit("TILE_DESELECTED");
  }

  private setupEventListeners(): void {
    eventBus.on("CENTER_ON_PROPERTY", ({ propertyId }) => {
      const store = useGameStore.getState();
      const property = store.properties[propertyId];
      if (!property) return;

      // Parse parcel coordinates from parcelId (format: "parcel-row-col")
      const parts = property.parcelId.split("-");
      const row = parseInt(parts[1] ?? "0", 10);
      const col = parseInt(parts[2] ?? "0", 10);
      const { x, y } = this.tileToScreen(col, row);
      this.cameras.main.centerOn(x, y);
    });
  }
}
