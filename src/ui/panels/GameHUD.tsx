import { useState, useEffect, useRef } from "react";
import { useGameStore } from "@game/state/GameStore";
import { eventBus } from "@game/events/EventSystem";
import { resolveTurn } from "@game/economy/TurnResolver";

/**
 * Animated number that lerps from previous value to current value.
 */
function AnimatedNumber({ value, formatter }: { value: number; formatter: (n: number) => string }) {
  const displayRef = useRef(value);
  const [display, setDisplay] = useState(value);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const start = displayRef.current;
    const end = value;
    if (start === end) return;

    const duration = 400;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = start + (end - start) * eased;
      displayRef.current = current;
      setDisplay(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        displayRef.current = end;
        setDisplay(end);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value]);

  return <>{formatter(display)}</>;
}

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return `$${amount.toFixed(0)}`;
}

export function GameHUD() {
  const phase = useGameStore((s) => s.phase);
  const player = useGameStore((s) => s.player);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const maxTurns = useGameStore((s) => s.maxTurns);
  const actionsRemaining = useGameStore((s) => s.actionsRemaining);
  const market = useGameStore((s) => s.market);
  const subphase = useGameStore((s) => s.subphase);
  const isResolving = useGameStore((s) => s.isResolving);
  const [stepLabel, setStepLabel] = useState<string | null>(null);

  useEffect(() => {
    const onStep = ({ label }: { label: string }) => setStepLabel(label);
    const onDone = () => setStepLabel(null);
    eventBus.on("TURN_STEP", onStep);
    eventBus.on("TURN_START", onDone);
    return () => {
      eventBus.off("TURN_STEP", onStep);
      eventBus.off("TURN_START", onDone);
    };
  }, []);

  if (phase !== "gameplay" || !player) return null;

  const cycleColors: Record<string, string> = {
    boom: "text-game-success",
    peak: "text-game-gold",
    bust: "text-game-danger",
    recovery: "text-game-accent",
  };

  return (
    <div className="absolute top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="flex justify-between items-start p-4">
        {/* Player info */}
        <div className="bg-game-panel/90 border border-game-border rounded-lg
                        p-3 pointer-events-auto backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-game text-xs text-game-accent">
              {player.role.toUpperCase()}
            </span>
            <span className="text-sm text-gray-400">{player.name}</span>
          </div>
          <div className="flex gap-4">
            <div>
              <span className="text-xs text-gray-500">Cash</span>
              <p className="font-game text-sm text-game-gold">
                <AnimatedNumber value={player.cash} formatter={formatCurrency} />
              </p>
            </div>
            <div>
              <span className="text-xs text-gray-500">Reputacion</span>
              <p className="font-game text-sm text-white">{player.reputation}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500">Propiedades</span>
              <p className="font-game text-sm text-white">
                {player.portfolio.length}
              </p>
            </div>
          </div>
        </div>

        {/* Turn info */}
        <div className="bg-game-panel/90 border border-game-border rounded-lg
                        p-3 pointer-events-auto backdrop-blur-sm text-center">
          <div className="font-game text-xs text-gray-400 mb-1">
            MES {currentTurn} / {maxTurns}
          </div>
          <div className="flex items-center gap-3">
            <div>
              <span className="text-xs text-gray-500">Mercado</span>
              <p className={`font-game text-xs ${cycleColors[market.cyclePhase] ?? "text-white"}`}>
                {market.cyclePhase.toUpperCase()}
              </p>
            </div>
            <div>
              <span className="text-xs text-gray-500">Acciones</span>
              <p className="font-game text-sm text-white">
                {actionsRemaining}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (currentTurn >= maxTurns) {
                useGameStore.getState().setPhase("game_over");
              } else {
                resolveTurn();
              }
            }}
            disabled={isResolving || (subphase !== "planning" && actionsRemaining > 0)}
            className="mt-2 px-4 py-1 bg-game-accent text-game-bg font-game
                       text-xs rounded hover:bg-game-gold transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentTurn >= maxTurns ? "VER RESULTADOS" : "SIGUIENTE MES"}
          </button>
          {stepLabel && (
            <div className="mt-1 text-xs text-game-accent animate-pulse text-center">
              {stepLabel}
            </div>
          )}
        </div>

        {/* Market multiplier + view toggle */}
        <div className="flex flex-col gap-2 items-end">
          <div className="bg-game-panel/90 border border-game-border rounded-lg
                          p-3 pointer-events-auto backdrop-blur-sm">
            <span className="text-xs text-gray-500">Multiplicador</span>
            <p className={`font-game text-lg ${market.cycleMultiplier >= 1 ? "text-game-success" : "text-game-danger"}`}>
              x<AnimatedNumber value={market.cycleMultiplier} formatter={(n) => n.toFixed(2)} />
            </p>
          </div>
          <ViewToggle />
        </div>
      </div>
    </div>
  );
}

function ViewToggle() {
  const [isOverview, setIsOverview] = useState(false);

  const toggle = () => {
    setIsOverview((v) => !v);
    eventBus.emit("TOGGLE_MAP_VIEW");
  };

  return (
    <button
      onClick={toggle}
      className="bg-game-panel/90 border border-game-border rounded-lg
                 px-3 py-2 pointer-events-auto backdrop-blur-sm
                 hover:border-game-accent transition-colors text-xs text-gray-400"
      title="Tecla M para alternar"
    >
      {isOverview ? "CALLE" : "MAPA"} <span className="text-gray-600 ml-1">[M]</span>
    </button>
  );
}
