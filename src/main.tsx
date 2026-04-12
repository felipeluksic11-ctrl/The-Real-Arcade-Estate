import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";
import { bootPhaser } from "./phaser/boot";

// 1. Start Phaser OUTSIDE React — directly on the DOM
bootPhaser(document.getElementById("phaser-container")!);

// 2. Mount React UI overlay separately
createRoot(document.getElementById("root")!).render(<App />);
