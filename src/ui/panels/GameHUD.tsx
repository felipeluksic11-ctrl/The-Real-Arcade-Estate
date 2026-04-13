import { useState, useEffect, useRef } from "react";
import { useGameStore } from "@game/state/GameStore";
import { ROLES } from "@config/roles";
import { eventBus } from "@game/events/EventSystem";
import { resolveTurn } from "@game/economy/TurnResolver";
import { getMonthlyDebtService } from "@game/economy/Debt";

/** Tiny sparkline of market multiplier history */
function Sparkline({ values, width = 60, height = 16 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="inline-block opacity-60">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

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

const CYCLE_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  boom:     { label: "AUGE",         color: "text-game-success",  icon: "▲" },
  peak:     { label: "PICO",         color: "text-game-gold",     icon: "◆" },
  bust:     { label: "CRISIS",       color: "text-game-danger",   icon: "▼" },
  recovery: { label: "RECUPERACION", color: "text-game-accent",   icon: "◎" },
};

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
  const [multiplierHistory, setMultiplierHistory] = useState<number[]>([]);

  useEffect(() => {
    const onStep = ({ label }: { label: string }) => setStepLabel(label);
    const onDone = () => {
      setStepLabel(null);
      const m = useGameStore.getState().market.cycleMultiplier;
      setMultiplierHistory((prev) => [...prev.slice(-11), m]);
    };
    eventBus.on("TURN_STEP", onStep);
    eventBus.on("TURN_START", onDone);
    return () => {
      eventBus.off("TURN_STEP", onStep);
      eventBus.off("TURN_START", onDone);
    };
  }, []);

  if (phase !== "gameplay" || !player) return null;

  const roleData = ROLES[player.role];
  const cycleInfo = CYCLE_CONFIG[market.cyclePhase] ?? CYCLE_CONFIG.recovery!;
  const turnProgress = (currentTurn / maxTurns) * 100;
  const actionsMax = player.role === "developer" ? 3 : player.role === "broker" ? 5 : 4;

  return (
    <div className="absolute top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="flex justify-between items-start p-4">
        {/* Player info */}
        <div className="bg-game-panel/90 border border-game-border rounded-lg
                        p-3 pointer-events-auto backdrop-blur-sm min-w-[180px]">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="font-display text-xs"
              style={{ color: roleData?.visual.color }}
            >
              {roleData?.name.toUpperCase() ?? player.role.toUpperCase()}
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-500">Cash</span>
              <span className="font-mono text-sm text-game-gold">
                <AnimatedNumber value={player.cash} formatter={formatCurrency} />
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-500">Reputacion</span>
              <span className="font-mono text-sm text-white">{player.reputation}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-500">Propiedades</span>
              <span className="font-mono text-sm text-white">{player.portfolio.length}</span>
            </div>
            {player.loans.length > 0 && (
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-gray-500">Deuda/mes</span>
                <span className="font-mono text-sm text-game-warning">
                  -{formatCurrency(getMonthlyDebtService(player.loans))}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Turn info (center) */}
        <div className="bg-game-panel/90 border border-game-border rounded-lg
                        p-3 pointer-events-auto backdrop-blur-sm text-center min-w-[200px]">
          {/* Turn progress bar */}
          <div className="mb-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">Mes</span>
              <span className="font-mono text-white">{currentTurn} / {maxTurns}</span>
            </div>
            <div className="h-1.5 bg-game-bg rounded-full overflow-hidden">
              <div
                className="h-full bg-game-accent rounded-full transition-all duration-300"
                style={{ width: `${turnProgress}%` }}
              />
            </div>
          </div>

          {/* Market cycle + actions */}
          <div className="flex items-center justify-center gap-4 mb-2">
            <div>
              <span className="text-xs text-gray-500">Mercado</span>
              <p className={`font-mono text-xs ${cycleInfo!.color}`}>
                {cycleInfo!.icon} {cycleInfo!.label}
              </p>
            </div>
            <div>
              <span className="text-xs text-gray-500">Acciones</span>
              <div className="flex gap-0.5 mt-0.5">
                {Array.from({ length: actionsMax }, (_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full border ${
                      i < actionsRemaining
                        ? "bg-game-accent border-game-accent"
                        : "bg-transparent border-game-border"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* End turn button */}
          <button
            type="button"
            onClick={() => {
              if (currentTurn >= maxTurns) {
                useGameStore.getState().setPhase("game_over");
              } else {
                resolveTurn();
              }
            }}
            disabled={isResolving || (subphase !== "planning" && actionsRemaining > 0)}
            className="w-full py-1.5 bg-game-accent text-game-bg font-display
                       text-xs rounded hover:bg-game-gold transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed btn-press"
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
            <p className={`font-mono text-lg ${market.cycleMultiplier >= 1 ? "text-game-success" : "text-game-danger"}`}>
              x<AnimatedNumber value={market.cycleMultiplier} formatter={(n) => n.toFixed(2)} />
            </p>
            {multiplierHistory.length >= 2 && (
              <div className={market.cycleMultiplier >= 1 ? "text-game-success" : "text-game-danger"}>
                <Sparkline values={multiplierHistory} />
              </div>
            )}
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
      type="button"
      onClick={toggle}
      className="bg-game-panel/90 border border-game-border rounded-lg
                 px-3 py-2 pointer-events-auto backdrop-blur-sm
                 hover:border-game-accent transition-colors text-xs text-gray-400 btn-press"
      title="Tecla M para alternar"
    >
      {isOverview ? "CALLE" : "MAPA"} <span className="text-gray-600 ml-1">[M]</span>
    </button>
  );
}
