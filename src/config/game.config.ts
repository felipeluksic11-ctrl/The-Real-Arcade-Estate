import * as Phaser from "phaser";
import { BootScene } from "@phaser/scenes/BootScene";
import { PreloadScene } from "@phaser/scenes/PreloadScene";
import { GameScene } from "@phaser/scenes/GameScene";

export function createGameConfig(
  parent: HTMLElement,
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: 1920,
    height: 1080,
    backgroundColor: "#0a0e1a",
    scene: [BootScene, PreloadScene, GameScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      pixelArt: false,
    },
    input: {
      activePointers: 2,
    },
  };
}
