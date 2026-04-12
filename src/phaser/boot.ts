import * as Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { PreloadScene } from "./scenes/PreloadScene";
import { GameScene } from "./scenes/GameScene";

let game: Phaser.Game | null = null;

/**
 * Create the Phaser game instance directly on a DOM element.
 * Called once from main.tsx — completely outside React's lifecycle.
 */
export function bootPhaser(container: HTMLElement): void {
  if (game) return;

  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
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
  });
}
