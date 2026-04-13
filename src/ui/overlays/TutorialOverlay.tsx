import { useEffect, useState, useCallback } from "react";
import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";

interface TutorialStep {
  id: string;
  title: string;
  message: string;
  /** Which area to highlight: "map", "hud", "panel", "endturn" */
  highlight: "map" | "hud" | "panel" | "endturn" | "none";
  /** What event triggers advancement to next step */
  advanceOn: string | null;
  /** Tip shown below the main message */
  tip?: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "welcome",
    title: "Bienvenido a Playa del Carmen",
    message:
      "Este es tu mapa isometrico de la Riviera Maya. Cada tile es una parcela con un valor real de mercado.",
    highlight: "map",
    advanceOn: null, // Manual advance (click "Siguiente")
    tip: "Mueve la camara con las flechas o arrastrando. Haz zoom con el scroll.",
  },
  {
    id: "select",
    title: "Selecciona una propiedad",
    message:
      "Haz click en cualquier tile del mapa para ver sus detalles: precio, zona, distancia a la playa, y mas.",
    highlight: "map",
    advanceOn: "TILE_SELECTED",
  },
  {
    id: "buy",
    title: "Compra tu primera propiedad",
    message:
      'En el panel derecho veras el precio y las opciones de compra. Puedes pagar cash o usar una hipoteca (25% de enganche).',
    highlight: "panel",
    advanceOn: "TRANSACTION_COMPLETE",
    tip: "Las propiedades cerca de la playa aprecian mas rapido.",
  },
  {
    id: "endturn",
    title: "Termina el mes",
    message:
      'Presiona "SIGUIENTE MES" para avanzar. El mercado se ajustara, tus propiedades se revaluaran, y cobraras renta.',
    highlight: "endturn",
    advanceOn: "TURN_START",
    tip: "Observa como el ciclo de mercado (Auge/Pico/Crisis/Recuperacion) afecta tus precios.",
  },
  {
    id: "done",
    title: "Listo para jugar!",
    message:
      "Tienes 60 meses para maximizar tu patrimonio. Compra, construye, vende, y maneja tu reputacion. Buena suerte!",
    highlight: "none",
    advanceOn: null,
    tip: "Tu score final depende de: Riqueza, Reputacion, Impacto Urbano y Resiliencia.",
  },
];

const STORAGE_KEY = "trae_tutorial_completed";

export function TutorialOverlay() {
  const phase = useGameStore((s) => s.phase);
  const [stepIndex, setStepIndex] = useState(0);
  const [active, setActive] = useState(false);

  // Check if tutorial should show
  useEffect(() => {
    if (phase !== "gameplay") return;
    const completed = localStorage.getItem(STORAGE_KEY);
    if (!completed) {
      setActive(true);
      setStepIndex(0);
    }
  }, [phase]);

  // Listen for events to advance steps
  const handleAdvance = useCallback(() => {
    setStepIndex((prev) => {
      const next = prev + 1;
      if (next >= TUTORIAL_STEPS.length) {
        setActive(false);
        localStorage.setItem(STORAGE_KEY, "true");
        return prev;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!active) return;
    const step = TUTORIAL_STEPS[stepIndex];
    if (!step?.advanceOn) return;

    const event = step.advanceOn as keyof typeof eventBus.all;
    const handler = () => handleAdvance();
    eventBus.on(event as any, handler);
    return () => {
      eventBus.off(event as any, handler);
    };
  }, [active, stepIndex, handleAdvance]);

  if (!active || phase !== "gameplay") return null;

  const step = TUTORIAL_STEPS[stepIndex];
  if (!step) return null;

  const isLastStep = stepIndex === TUTORIAL_STEPS.length - 1;

  const dismiss = () => {
    setActive(false);
    localStorage.setItem(STORAGE_KEY, "true");
  };

  return (
    <div className="absolute inset-0 z-[60] pointer-events-none">
      {/* Spotlight overlay — dims everything except highlighted area */}
      {step.highlight !== "none" && (
        <div className="absolute inset-0 bg-black/40 pointer-events-auto" onClick={dismiss} />
      )}

      {/* Tutorial card */}
      <div
        className={`absolute pointer-events-auto animate-slide-up ${getCardPosition(step.highlight)}`}
      >
        <div className="bg-game-panel border border-game-accent rounded-lg p-4 max-w-sm shadow-xl">
          {/* Step indicator */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500">
              {stepIndex + 1} / {TUTORIAL_STEPS.length}
            </span>
            <button
              type="button"
              onClick={dismiss}
              className="text-xs text-gray-500 hover:text-white transition-colors"
            >
              Saltar tutorial
            </button>
          </div>

          {/* Content */}
          <h3 className="font-display text-sm text-game-accent mb-2">{step.title}</h3>
          <p className="text-sm text-gray-300 leading-relaxed mb-3">{step.message}</p>

          {step.tip && (
            <p className="text-xs text-game-gold bg-game-gold/5 rounded p-2 mb-3">
              {step.tip}
            </p>
          )}

          {/* Action button */}
          {!step.advanceOn && (
            <button
              type="button"
              onClick={isLastStep ? dismiss : handleAdvance}
              className="w-full py-2 bg-game-accent text-game-bg font-display text-xs
                         rounded hover:bg-game-gold transition-colors btn-press"
            >
              {isLastStep ? "COMENZAR!" : "SIGUIENTE"}
            </button>
          )}
          {step.advanceOn && (
            <div className="text-xs text-game-accent animate-pulse text-center">
              {getAdvanceHint(step.advanceOn)}
            </div>
          )}

          {/* Progress dots */}
          <div className="flex justify-center gap-1.5 mt-3">
            {TUTORIAL_STEPS.map((_, i) => (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full ${
                  i === stepIndex ? "bg-game-accent" : i < stepIndex ? "bg-game-accent/40" : "bg-game-border"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getCardPosition(highlight: TutorialStep["highlight"]): string {
  switch (highlight) {
    case "map":
      return "bottom-8 left-1/2 -translate-x-1/2";
    case "panel":
      return "top-24 right-[22rem]";
    case "endturn":
      return "top-24 left-1/2 -translate-x-1/2";
    case "hud":
      return "top-20 left-4";
    case "none":
      return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
  }
}

function getAdvanceHint(event: string): string {
  switch (event) {
    case "TILE_SELECTED":
      return "Haz click en un tile del mapa...";
    case "TRANSACTION_COMPLETE":
      return "Compra una propiedad...";
    case "TURN_START":
      return 'Presiona "SIGUIENTE MES"...';
    default:
      return "Continua jugando...";
  }
}
