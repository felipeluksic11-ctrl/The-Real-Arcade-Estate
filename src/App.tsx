import { PhaserGame } from "@phaser/PhaserGame";
import { MainMenu } from "@ui/screens/MainMenu";
import { GameHUD } from "@ui/panels/GameHUD";
import { PropertyPanel } from "@ui/panels/PropertyPanel";

export function App() {
  return (
    <div className="relative w-full h-full bg-game-bg">
      {/* Phaser canvas layer */}
      <PhaserGame />

      {/* React UI overlay */}
      <MainMenu />
      <GameHUD />
      <PropertyPanel />
    </div>
  );
}
