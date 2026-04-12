import * as Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create(): void {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2 - 40, "THE REAL ARCADE ESTATE", {
        fontFamily: '"Press Start 2P"',
        fontSize: "20px",
        color: "#4a9eff",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 20, "Cargando...", {
        fontFamily: '"Press Start 2P"',
        fontSize: "12px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.time.delayedCall(300, () => {
      this.scene.start("PreloadScene");
    });
  }
}
