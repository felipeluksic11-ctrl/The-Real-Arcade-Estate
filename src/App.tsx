import { ErrorBoundary } from "@ui/ErrorBoundary";
import { MainMenu } from "@ui/screens/MainMenu";
import { GameOver } from "@ui/screens/GameOver";
import { GameHUD } from "@ui/panels/GameHUD";
import { PropertyPanel } from "@ui/panels/PropertyPanel";
import { EventToast } from "@ui/panels/EventToast";
import { TutorialOverlay } from "@ui/overlays/TutorialOverlay";
import { HintsOverlay } from "@ui/overlays/HintsOverlay";

export function App() {
  return (
    <ErrorBoundary>
      <MainMenu />
      <GameHUD />
      <PropertyPanel />
      <EventToast />
      <TutorialOverlay />
      <HintsOverlay />
      <GameOver />
    </ErrorBoundary>
  );
}
